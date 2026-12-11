import { createContext, useContext, useState } from 'react'

const OfficeContext = createContext(null)

export function OfficeProvider({ children }) {
  // Move your dummy agents array here, as the starting value

  const [agents, setAgents] = useState([
    { id: 1, name: 'Michael', role: 'manager', status: 'idle' },
    { id: 2, name: 'Dwight', role: 'worker', status: 'idle' },
    { id: 3, name: 'Pam', role: 'worker', status: 'working' },
    { id: 4, name: 'Jim', role: 'worker', status: 'idle' }
  ])
  const [tasks, setTasks] = useState([])

  return (
    <OfficeContext.Provider value={{ agents, setAgents, tasks, setTasks }}>
      {children}
    </OfficeContext.Provider>
  )
}

// A shortcut so components write useOffice() instead of useContext(OfficeContext)
export function useOffice() {
  return useContext(OfficeContext)
}