const BASE_URL = 'http://localhost:5003'

// Every request goes through this helper
async function request(path, options) {
  const response = await fetch(`${BASE_URL}${path}`, options)

  // fetch only throws on network failure, so check the status yourself
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`)
  }

  return response.json()
}

export const getAgents = () => request('/agents')
export const getTasks = () => request('/tasks')

export const createTask = (title) =>
  request('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  })

export const getMessages = () => request('/chat')

export const sendMessage = (message) =>
  request('/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  })