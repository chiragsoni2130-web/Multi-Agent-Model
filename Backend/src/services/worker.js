import prisma from '../prismaClient.js'
import callLLM from '../llm/callLLM.js'
import { TASK_STATUS, AGENT_STATUS, MAX_RETRIES, RETRY_BASE_DELAY_MS, TASK_TIMEOUT_MS } from '../constants.js'
import { getWorkerPrompt, buildTaskPrompt } from './workerPrompts.js'
import { transitionTask } from './taskQueue.js'
import { withTimeout } from './withTimeout.js'
import { verifyResult } from './manager.js'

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

    const result = await withTimeout(callLLM(prompt, systemPrompt), TASK_TIMEOUT_MS)

    const verdict = await withTimeout(verifyResult(task, result, parentTitle), TASK_TIMEOUT_MS)

    if (!verdict.approved) {
      throw new Error(`Rejected by manager: ${verdict.reason}`)
    }

    // Mark task as completed and save the result
    await transitionTask(
      task.id,
      TASK_STATUS.IN_PROGRESS,
      TASK_STATUS.DONE,
      { result }
    )

  } catch (err) {
    console.log(err.message)

    if (task.retries < MAX_RETRIES) {
      // Retries left: wait 2s, 4s, 8s... after each failure
      const delay = RETRY_BASE_DELAY_MS * 2 ** task.retries

      // Put the task back in the queue, due after the delay
      await transitionTask(
        task.id,
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.QUEUED,
        {
          retries: { increment: 1 },
          assignedToId: null,
          availableAt: new Date(Date.now() + delay)
        }
      )
    } else {
      // Out of retries: your existing code, unchanged
      await transitionTask(
        task.id,
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.FAILED,
        { result: err.message }
      )
    }
  } finally {
    // 5. Set the agent back to idle
    await prisma.agent.update({
      where: { id: agent.id },
      data: { status: AGENT_STATUS.IDLE }
    })
  }
}