// Fake reply used while building, so no API requests are sent
async function mockReply(prompt) {
  return `Mock reply: I received "${prompt}"`
}

async function callLLM(prompt, systemPrompt = '') {
  // Read the mode from .env, and default to mock if it's missing
  const mode = process.env.LLM_MODE || 'mock'

  if (mode === 'mock') {
    return mockReply(prompt)
  }

  if (mode === 'real') {
    throw new Error('Real LLM mode is not implemented yet')
  }

  throw new Error(`Unknown LLM_MODE: ${mode}`)
}

export default callLLM