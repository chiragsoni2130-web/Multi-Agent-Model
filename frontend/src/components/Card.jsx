import './Card.css'

function Card({ name, role, status, currentTask }) {
  return (
    <div className={`card status-${status}`}>
      <h3>{name}</h3>
      <p>{role}</p>
      <span>{status}</span>
      {currentTask && <small>Working on: {currentTask}</small>}
    </div>
  )
}

export default Card