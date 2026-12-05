import { z } from 'zod'
import prisma from '../prismaClient.js'
import callLLM from '../llm/callLLM.js'
import { SPECIALTY, VERIFY_PHRASE } from '../constants.js'

const subtaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000),
  specialty: z.enum(Object.values(SPECIALTY))
})

const decompositionSchema = z.object({
  subtasks: z.array(subtaskSchema).min(2).max(4)
})

// JOB 1: the manager's instructions (the word "subtasks" must be in here, the mock looks for it)
const MANAGER_SYSTEM_PROMPT = `You are the manager of a small team. Split the user's task into subtasks.
Reply with ONLY valid JSON, no extra text, in exactly this shape:
{"subtasks":[{"title":"...","description":"...","specialty":"researcher"}]}
Rules: 2 to 4 subtasks. specialty must be one of: ${Object.values(SPECIALTY).join(', ')}.`

// JOB 2: cut the JSON out of the reply text
function extractJson(text) {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')

  if (start === -1 || end === -1) {
    throw new Error('Manager reply has no JSON')
  }

  return text.slice(start, end + 1)
}

// JOB 3: ask the manager, then check what comes back
export async function decomposeTask(task) {
  const userPrompt = `Task: ${task.title}\nDetails: ${task.description ?? 'none'}`
  const reply = await callLLM(userPrompt, MANAGER_SYSTEM_PROMPT)
  const jsonText = extractJson(reply)

  let parsed
  try {
    parsed = JSON.parse(jsonText)
  } catch (err) {
    throw new Error(`Manager returned invalid JSON: ${err.message}`)
  }

  const result = decompositionSchema.safeParse(parsed)
  if (!result.success) {
    throw new Error(`Manager output failed validation: ${result.error.message}`)
  }

  return result.data.subtasks
}

// JOB 4: file the subtasks in the database
export async function createSubtasks(parentTask, subtasks) {
  return prisma.$transaction(
    subtasks.map((subtask) =>
      prisma.task.create({
        data: {
          title: subtask.title,
          description: subtask.description,
          specialty: subtask.specialty,
          parentId: parentTask.id
        }
      })
    )
  )
}

const verdictSchema = z.object({
  approved: z.boolean(),
  reason: z.string().trim().max(500)
})

const VERIFIER_SYSTEM_PROMPT = `You are a ${VERIFY_PHRASE} on a small team. You are given an assignment and the work a colleague produced. Decide whether the work actually does the assignment.
Reply with ONLY valid JSON in exactly this shape:
{"approved":true,"reason":"one short sentence"}
Approve unless the work is empty, off-topic, or clearly incomplete.`

export async function verifyResult(task, result, parentTitle) {
  // 1. Build the prompt: goal, assignment, details, and the work produced
  const prompt = `Overall goal: ${parentTitle}\nAssignment: ${task.title}\nDetails: ${task.description ?? 'none'}\nWork produced:\n${result}`

  // 2. Ask the reviewer
  const reply = await callLLM(prompt, VERIFIER_SYSTEM_PROMPT)

  // 3. Cut out the JSON, parse it, validate it (same steps as decomposeTask)
  const jsonText = extractJson(reply)

  let parsed
  try {
    parsed = JSON.parse(jsonText)
  } catch (err) {
    throw new Error(`Verifier returned invalid JSON: ${err.message}`)
  }

  const verdict = verdictSchema.safeParse(parsed)
  if (!verdict.success) {
    throw new Error(`Verifier output failed validation: ${verdict.error.message}`)
  }

  // 4. Return the verdict ({ approved, reason })
  return verdict.data
}