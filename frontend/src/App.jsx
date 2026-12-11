import './App.css'
import Card from './components/Card'
import SidePanel from './components/SidePanel'
import { useOffice } from './context/OfficeContext'

function App() {
  const { agents, tasks, loading, error } = useOffice()

  return (
    <div className="layout">
      <div className="main">
        <h1>Multi-Agent Office</h1>

        {loading && <p>Loading...</p>}
        {error && <p>Backend problem: {error}</p>}

        <div className="office">
          {agents.map((agent) => {
            // The subtask this agent is running right now (undefined if none)
            const current = tasks.find(
              (t) => t.assignedToId === agent.id && t.status === 'in_progress'
            )

            return (
              <Card
                key={agent.id}
                name={agent.name}
                role={agent.role}
                status={agent.status}
                currentTask={current?.title}
              />
            )
          })}
        </div>
      </div>

      <SidePanel />
    </div>
  )
}

export default App