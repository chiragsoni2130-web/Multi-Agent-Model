import prisma from '../prismaClient.js'
import { TASK_STATUS, AGENT_STATUS } from '../constants.js'
import { transitionTask, finalizeParent } from './taskQueue.js'

export async function recoverStuckTasks() {
  // 1. Find subtasks that were in progress when the server stopped
  const stuck = await prisma.task.findMany({
    where: { status: TASK_STATUS.IN_PROGRESS, parentId: { not: null } }
  })

  // 2. Put each one back in the queue and free it from its agent
  for (const task of stuck) {
    await transitionTask(task.id, TASK_STATUS.IN_PROGRESS, TASK_STATUS.QUEUED, { assignedToId: null })
  }

  // 3. Every agent starts idle
  await prisma.agent.updateMany({ data: { status: AGENT_STATUS.IDLE } })

  // 4. Parents still in progress whose subtasks all finished before the crash
  const parents = await prisma.task.findMany({
    where: { status: TASK_STATUS.IN_PROGRESS, parentId: null }
  })
  for (const parent of parents) {
    await finalizeParent(parent.id)
  }

  console.log(`Recovered ${stuck.length} stuck tasks`)
}