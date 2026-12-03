import prisma from '../prismaClient.js'
import { TASK_STATUS } from '../constants.js'
import { assertTransition } from './stateMachine.js'

// Moves a task from one status to another, only if it still has the expected status
// Returns true if this call made the change, false if someone else got there first
export async function transitionTask(taskId, from, to, data = {}) {
  assertTransition(from, to)

  const result = await prisma.task.updateMany({
    where: { id: taskId, status: from },
    data: { status: to, ...data }
  })

  return result.count === 1
}

export async function claimNextTask(agent) {
  const candidate = await prisma.task.findFirst({
    where: {
      status: TASK_STATUS.QUEUED,
      specialty: agent.specialty,
      parentId: { not: null }
    },
    orderBy: { createdAt: 'asc' }
  })

  if (!candidate) {
    return null
  }

  const won = await transitionTask(
    candidate.id,
    TASK_STATUS.QUEUED,
    TASK_STATUS.IN_PROGRESS,
    { assignedToId: agent.id }
  )

  if (!won) {
    return null
  }

  return { ...candidate, status: TASK_STATUS.IN_PROGRESS, assignedToId: agent.id }
}