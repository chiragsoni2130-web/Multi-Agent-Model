import { createContext, useContext, useState, useEffect } from 'react'
import { getAgents, getMessages, getTasks } from '../api'

const OfficeContext = createContext(null)

const POLL_INTERVAL_MS = 2000

export function OfficeProvider({ children }) {
  const [agents, setAgents] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [messages, setMessages] = useState([])

  useEffect(() => {
    // Fetch agents and tasks together and store them
    async function load() {
      try {
        const [agentsData, tasksData, messagesData] = await Promise.all([getAgents(), getTasks(), getMessages()])
        setAgents(agentsData)
        setTasks(tasksData)
        setMessages(messagesData)
        setError(null)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    // Load once now, then keep refreshing
    load()
    const timer = setInterval(load, POLL_INTERVAL_MS)

    // Cleanup: stop polling when the provider goes away
    return () => clearInterval(timer)
  }, [])

  return (
    <OfficeContext.Provider value={{ agents, setAgents, tasks, setTasks, messages, setMessages, loading, error }}>
      {children}
    </OfficeContext.Provider>
  )
}

// A shortcut so components write useOffice() instead of useContext(OfficeContext)
export function useOffice() {
  return useContext(OfficeContext)
}