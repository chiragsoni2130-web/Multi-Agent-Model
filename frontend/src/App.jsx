import './App.css'
import Card from './components/Card'

const agents = [
  { id: 1, name: 'Michael', role: 'manager', status: 'idle' },
  { id: 2, name: 'Dwight', role: 'worker', status: 'idle' },
  { id: 3, name: 'Pam', role: 'worker', status: 'working' },
  { id: 4, name: 'Jim', role: 'worker', status: 'idle' }
]

function App() {
  return (
    <div>
      <h1>Multi-Agent Office</h1>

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