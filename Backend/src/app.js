import express from 'express'
import cors from 'cors'

const app = express()

// Middleware (must come before routes)
app.use(cors())
app.use(express.json())

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true })
})

// Routes will be mounted here later

export default app