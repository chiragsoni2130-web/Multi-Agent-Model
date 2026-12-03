// Task lifecycle
export const TASK_STATUS = {
  QUEUED: 'queued',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
  FAILED: 'failed'
}

// Agent status
export const AGENT_STATUS = {
  IDLE: 'idle',
  WORKING: 'working'
}

// Agent roles
export const ROLE = {
  MANAGER: 'manager',
  WORKER: 'worker'
}

// Add sender names
export const SENDER = {
  USER: 'user',
  MANAGER: 'manager'
}

export const SPECIALTY = {
  RESEARCHER: 'researcher',
  WRITER: 'writer',
  CODER: 'coder'
}

export const WORKER_PHRASE = 'team member in a small office'