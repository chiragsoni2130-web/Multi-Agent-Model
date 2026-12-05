import { VERIFY_PHRASE, WORKER_PHRASE } from '../constants.js'

// Pause for a number of milliseconds without blocking the server
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Fake reply used while building, so no API requests are sent
async function mockReply(prompt, systemPrompt = '') {
  if (systemPrompt.includes('subtasks')) {
    const fake = {
      subtasks: [
        { title: 'Research the topic', description: 'Collect the key facts', specialty: 'researcher' },
        { title: 'Write about the topic', description: 'Make documentation', specialty: 'writer' },
        { title: 'Write the code', description: 'make error free and production ready code', specialty: 'coder' }
      ]
    }
    return JSON.stringify(fake)
  }

  // Worker request: the system prompt contains the shared worker phrase
  if (systemPrompt.includes(WORKER_PHRASE)) {
    // Wait a random 1-3 seconds, like a real LLM call
    await sleep(1000 + Math.floor(Math.random() * 2000))

    // Forced failure for testing: put [fail] in a task title
    if (prompt.includes('[fail]')) {
      throw new Error('Mock worker failure')
    }

    // Forced hang for testing: the promise never settles
    if (prompt.includes('[hang]')) {
      await new Promise(() => { })
    }

    // Find the line of the prompt that holds this worker's assignment
    const assignmentLine = prompt
      .split('\n')
      .find((line) => line.startsWith('Your assignment:')) ?? 'Your assignment: unknown'

    return `Mock result. ${assignmentLine}`
  }

  if (systemPrompt.includes(VERIFY_PHRASE)) {
    const approved = !prompt.includes('[reject]')

    return JSON.stringify({ approved, reason: approved ? 'Looks good' : 'Mock rejection' })
  }

  return `Mock reply: I received "${prompt}"`
}

// Calls the real Groq API
async function realReply(prompt, systemPrompt) {
  const apiKey = process.env.GROQ_API_KEY
  const model = process.env.LLM_MODEL

  if (!apiKey || !model) {
    throw new Error('GROQ_API_KEY and LLM_MODEL must be set in .env')
  }

  // Build the conversation: optional system message, then the user's prompt
  const messages = []
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt })
  }
  messages.push({ role: 'user', content: prompt })

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({ model, messages }),
    signal: AbortSignal.timeout(30000)
  })

  // Stop here if Groq returned an error
  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Groq API error ${response.status}: ${errorText}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

async function callLLM(prompt, systemPrompt = '') {
  // Read the mode from .env, and default to mock if it's missing
  const mode = process.env.LLM_MODE || 'mock'

  if (mode === 'mock') {
    return mockReply(prompt, systemPrompt)
  }

  if (mode === 'real') {
    return realReply(prompt, systemPrompt)
  }

  throw new Error(`Unknown LLM_MODE: ${mode}`)
}

export default callLLM