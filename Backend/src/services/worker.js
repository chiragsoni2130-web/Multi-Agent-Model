import prisma from '../prismaClient.js'
import callLLM from '../llm/callLLM.js'
import { TASK_STATUS, AGENT_STATUS } from '../constants.js'
import { getWorkerPrompt, buildTaskPrompt } from './workerPrompts.js'
import { transitionTask } from './taskQueue.js'

export async function runTask(task, agent) {
  try {
    // 1. mark the agent as working
    await prisma.agent.update({
      where: { id: agent.id },
      data: { status: AGENT_STATUS.WORKING }
    })

    // 2. fetch the parent task, to get its title for context
    const parent = await prisma.task.findUnique({
      where: { id: task.parentId }
    })

    const parentTitle = parent?.title ?? 'unknown'

    // 3. try: build both prompts, call callLLM, then mark the task done and save the result
    const prompt = buildTaskPrompt(task, parentTitle)
    const systemPrompt = getWorkerPrompt(agent.specialty)

    const result = await callLLM(prompt, systemPrompt)

    // Mark task as completed and save the result
    await transitionTask(
      task.id,
      TASK_STATUS.IN_PROGRESS,
      TASK_STATUS.DONE,
      { result }
    )

  } catch (err) {
    // 4. Mark task as failed and save the error
    console.log(err.message)

    await transitionTask(
      task.id,
      TASK_STATUS.IN_PROGRESS,
      TASK_STATUS.FAILED,
      { result: err.message }
    )

  } finally {
    // 5. Set the agent back to idle
    await prisma.agent.update({
      where: { id: agent.id },
      data: { status: AGENT_STATUS.IDLE }
    })
  }
}