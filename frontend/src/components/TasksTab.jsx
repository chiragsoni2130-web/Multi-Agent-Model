import { useOffice } from '../context/OfficeContext'
import AddTaskForm from './AddTaskForm'

function TasksTab() {
  const { tasks } = useOffice()

  // Parent tasks have no parent, subtasks point to one
  const parents = tasks.filter((t) => t.parentId === null)

  return (
    <div>
      <AddTaskForm />

      {parents.length === 0 && <p>No tasks yet</p>}

      {parents.map((parent) => {
        // Only the subtasks that belong to this parent
        const subtasks = tasks.filter((t) => t.parentId === parent.id)

        return (
          <div key={parent.id} className={`task status-${parent.status}`}>
            <h4>{parent.title}</h4>
            <span>{parent.status}</span>

            {parent.result && <p className="task-result">{parent.result}</p>}

            {subtasks.map((sub) => (
              <div key={sub.id} className={`subtask status-${sub.status}`}>
                <strong>{sub.title}</strong> ({sub.specialty}) <span>{sub.status}</span>
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export default TasksTab