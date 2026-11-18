import express from 'express'
import cors from 'cors'
import agentRoutes from './routes/agentRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import chatRoutes from './routes/chatRoutes.js'

const app = express()

// Middleware (must come before routes)
app.use(cors())
app.use(express.json())

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true })
})

// Routes will be mounted here later
app.use('/agents', agentRoutes)
app.use('/tasks', taskRoutes)
app.use('/chat', chatRoutes)

export default app