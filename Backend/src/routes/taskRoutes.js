import express from 'express'
import prisma from '../prismaClient.js'

const router = express.Router()

// Get all tasks, newest first
router.get('/', async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.json(tasks)
  } catch (err) {
    console.log(err.message)
    res.status(500).json({ message: 'Could not fetch tasks' })
  }
})

// Create a new task
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body ?? {}

    // Validate the title: check the type first, then trim
    if (typeof title !== 'string') {
      return res.status(400).json({ message: 'Title is required' })
    }
    const cleanTitle = title.trim()
    if (cleanTitle === '' || cleanTitle.length > 200) {
      return res.status(400).json({ message: 'Title must be 1-200 characters' })
    }

    // Description is optional, but must be text if sent
    if (description !== undefined && typeof description !== 'string') {
      return res.status(400).json({ message: 'Description must be text' })
    }

    // Save the task (status defaults to 'queued' from the schema)
    const newTask = await prisma.task.create({
      data: {
        title: cleanTitle,
        description
      }
    })

    res.status(201).json(newTask)
  } catch (err) {
    console.log(err.message)
    res.status(500).json({ message: 'Could not create task' })
  }
})

export default router