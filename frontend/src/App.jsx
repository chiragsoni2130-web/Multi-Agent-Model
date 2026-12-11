import './App.css'
import Card from './components/Card'
import { useOffice } from './context/OfficeContext'

function App() {
  const { agents, loading, error } = useOffice()

  return (
    <div>
      <h1>Multi-Agent Office</h1>

      {loading && <p>Loading...</p>}
      {error && <p>Backend problem: {error}</p>}

      <div className="office">
        {agents.map((agent) => (
          <Card
            key={agent.id}
            name={agent.name}
            role={agent.role}
            status={agent.status}
          />
        ))}
      </div>
    </div>
  )
}

export default App