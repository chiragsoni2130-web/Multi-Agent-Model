import express from 'express'
import prisma from '../prismaClient.js'

const router = express.Router()

// Get all agents
router.get('/', async (req, res) => {
  try {
    const agents = await prisma.agent.findMany()
    res.json(agents)
  } catch (err) {
    console.log(err.message)
    res.status(500).json({ message: 'Could not fetch agents' })
  }
})

export default router