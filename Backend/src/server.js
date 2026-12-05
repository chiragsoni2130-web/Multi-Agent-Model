import app from './app.js'
import { startWorkers } from './services/workerLoop.js'
import { recoverStuckTasks } from './services/recovery.js'

const PORT = process.env.PORT || 5003

app.listen(PORT, async () => {
  console.log(`Server has started on port: ${PORT}`)

  try {
    await recoverStuckTasks()
    await startWorkers()
  } catch (err) {
    console.log(`Startup failed: ${err.message}`)
  }
})