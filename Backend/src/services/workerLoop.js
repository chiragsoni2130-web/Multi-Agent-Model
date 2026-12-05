import prisma from '../prismaClient.js'
import { ROLE } from '../constants.js'
import { claimNextTask, finalizeParent } from './taskQueue.js'
import { runTask } from './worker.js'

const POLL_INTERVAL_MS = 2000
let running = false

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// One worker's endless loop
async function workerLoop(agent) {
  while (running) {
    try {
      const task = await claimNextTask(agent)

      if (task) {
        console.log(`${agent.name} picked task ${task.id}`)
        await runTask(task, agent)
        await finalizeParent(task.parentId)
      } else {
        await sleep(POLL_INTERVAL_MS)
      }

    } catch (err) {
      console.log(`${agent.name} loop error: ${err.message}`)
      await sleep(POLL_INTERVAL_MS)
    }
  }
}

// Start one loop per worker
export async function startWorkers() {
  const workers = await prisma.agent.findMany({ where: { role: ROLE.WORKER } })
  running = true

  for (const agent of workers) {
    workerLoop(agent)   // no await on purpose, see below
  }

  console.log(`Started ${workers.length} workers`)
}

export function stopWorkers() {
  running = false
}