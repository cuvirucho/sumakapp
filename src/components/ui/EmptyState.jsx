import './ui.css'

export default function EmptyState({ icon = '📭', title, message, action }) {
  return (
    <div className="empty">
      <div className="empty__icon">{icon}</div>
      {title && <div className="empty__title">{title}</div>}
      {message && <p>{message}</p>}
      {action && <div style={{ marginTop: 'var(--sp-4)' }}>{action}</div>}
    </div>
  )
}
