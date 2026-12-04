import app from './app.js'
import { startWorkers } from './services/workerLoop.js'

const PORT = process.env.PORT || 5003

app.listen(PORT, () => {
  console.log(`Server has started on port: ${PORT}`)
  startWorkers().catch((err) => console.log(`Could not start workers: ${err.message}`))
})