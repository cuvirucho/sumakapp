import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import { useAlerts } from '../hooks/useAlerts'
import { SEVERITY_ICON } from '../features/notifications/alerts'

export default function NotificationsBell() {
  const alerts = useAlerts()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <div className="bell">
      <Button variant="ghost" icon title="Notificaciones" onClick={() => setOpen((o) => !o)}>
        🔔
        {alerts.length > 0 && <span className="bell__dot">{alerts.length}</span>}
      </Button>
      {open && (
        <>
          <div className="bell__overlay" onClick={() => setOpen(false)} />
          <div className="bell__menu">
            <div className="bell__head">Notificaciones</div>
            {alerts.length === 0 ? (
              <div className="bell__empty">Sin alertas 🎉</div>
            ) : (
              alerts.slice(0, 8).map((a) => (
                <button
                  key={a.id}
                  className="bell__item"
                  onClick={() => { setOpen(false); navigate(a.to) }}
                >
                  <span>{SEVERITY_ICON[a.severity]}</span>
                  <span>{a.text}</span>
                </button>
              ))
            )}
            <button
              className="bell__all"
              onClick={() => { setOpen(false); navigate('/notifications') }}
            >
              Ver todas
            </button>
          </div>
        </>
      )}
    </div>
  )
}
