import { TASK_STATUS } from '../constants.js'

// Each status lists the statuses it is allowed to move to
const ALLOWED_TRANSITIONS = {
  [TASK_STATUS.QUEUED]: [TASK_STATUS.IN_PROGRESS, TASK_STATUS.FAILED],
  [TASK_STATUS.IN_PROGRESS]: [TASK_STATUS.DONE, TASK_STATUS.FAILED, TASK_STATUS.QUEUED],
  [TASK_STATUS.DONE]: [],
  [TASK_STATUS.FAILED]: []
}

export function canTransition(from, to) {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false
}

// Throws if the move is not allowed
export function assertTransition(from, to) {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid task transition: ${from} -> ${to}`)
  }
}