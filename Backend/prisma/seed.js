import prisma from '../src/prismaClient.js'
import { ROLE, AGENT_STATUS } from '../src/constants.js'

const agents = [
  { name: 'Michael', role: ROLE.MANAGER, specialty: null },
  { name: 'Dwight', role: ROLE.WORKER, specialty: 'researcher' },
  { name: 'Pam', role: ROLE.MANAGER, specialty: 'writer' },
  { name: 'Jim', role: ROLE.MANAGER, specialty: 'coder' }
]

async function seed() {
  try {
    for (const agent of agents) {
      // Create the agent only if its name doesn't exist yet
      await prisma.agent.upsert({
        where: { name: agent.name },
        update: {},
        create: { ...agent, status: AGENT_STATUS.IDLE }
      })
    }
    console.log('Agents seeded')
  } catch (err) {
    console.log(err.message)
  } finally {
    await prisma.$disconnect()
  }
}

seed()