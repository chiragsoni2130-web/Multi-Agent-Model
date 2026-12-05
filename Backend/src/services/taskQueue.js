import prisma from '../prismaClient.js'
import { TASK_STATUS, SENDER } from '../constants.js'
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

// Closes a parent and tells the user in chat
async function closeParent(parentId, status, result) {
  // 1. Try to close it; only the worker that wins continues
  const closed = await transitionTask(parentId, TASK_STATUS.IN_PROGRESS, status, { result })
  if (!closed) {
    return
  }

  // 2. Get the parent's title
  const parent = await prisma.task.findUnique({ where: { id: parentId } })

  // 3. Save the manager's message
  const label = status === TASK_STATUS.DONE ? 'finished' : 'failed'
  await prisma.message.create({
    data: {
      sender: SENDER.MANAGER,
      content: `Task "${parent.title}" ${label}.\n\n${result}`
    }
  })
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
    await closeParent(parentId, TASK_STATUS.FAILED, reason)
    return
  }

  const combined = subtasks.map((t) => `${t.title}: ${t.result}`).join('\n')
  await closeParent(parentId, TASK_STATUS.DONE, combined)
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