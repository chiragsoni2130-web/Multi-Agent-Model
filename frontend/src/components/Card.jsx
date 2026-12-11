import './Card.css'

function Card({ name, role, status }) {
  return (
    <div className={`card status-${status}`}>
      <h3>{name}</h3>
      <p>{role}</p>
      <span>{status}</span>
    </div>
  )
}

export default Card