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

export async function finalizeParent(parentId) {
  const subtasks = await prisma.task.findMany({
    where: { parentId: parentId }
  })

  if (subtasks.length === 0) {
    return
  }

  const unfinished = subtasks.some(
    (t) => t.status === TASK_STATUS.IN_PROGRESS || t.status === TASK_STATUS.QUEUED
  )
  if (unfinished) {
    return
  }

  const failedTasks = subtasks.filter((t) => t.status === TASK_STATUS.FAILED)
  if (failedTasks.length > 0) {
    const reason = failedTasks.map((t) => `${t.title}: ${t.result}`).join('\n')
    await transitionTask(parentId, TASK_STATUS.IN_PROGRESS, TASK_STATUS.FAILED, { result: reason })
    return
  }

  const combined = subtasks.map((t) => `${t.title}: ${t.result}`).join('\n')
  await transitionTask(parentId, TASK_STATUS.IN_PROGRESS, TASK_STATUS.DONE, { result: combined })
}

export async function claimNextTask(agent) {
  const candidate = await prisma.task.findFirst({
    where: {
      status: TASK_STATUS.QUEUED,
      specialty: agent.specialty,
      parentId: { not: null },
      availableAt: { lte: new Date() }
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