import { useState } from 'react'
import TasksTab from './TasksTab'

function SidePanel() {
  const [activeTab, setActiveTab] = useState('tasks')

  return (
    <div className="side-panel">
      <div className="tabs">
        <button onClick={() => setActiveTab('chat')}>Chat</button>
        <button onClick={() => setActiveTab('tasks')}>Tasks</button>
      </div>

      {activeTab === 'chat' && <p>Chat tab coming next</p>}
      {activeTab === 'tasks' && <TasksTab />}
    </div>
  )
}

export default SidePanel