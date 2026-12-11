import { useState } from 'react'
import ChatTab from './ChatTab'
import TasksTab from './TasksTab'

function SidePanel() {
  const [activeTab, setActiveTab] = useState('tasks')

  return (
    <div className="side-panel">
      <div className="tabs">
        <button
          className={activeTab === 'chat' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('chat')}
        >
          Chat
        </button>
        <button
          className={activeTab === 'tasks' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('tasks')}
        >
          Tasks
        </button>
      </div>

      {activeTab === 'chat' && <ChatTab />}
      {activeTab === 'tasks' && <TasksTab />}
    </div>
  )
}

export default SidePanel