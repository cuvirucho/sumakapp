import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import { useAlerts } from '../hooks/useAlerts'
import { SEVERITY_ICON } from '../features/notifications/alerts'
import './dashboard.css'

export default function NotificationsPage() {
  const alerts = useAlerts()

  return (
    <div className="page">
      <h1 className="page__title">Notificaciones</h1>
      <p className="page__subtitle">{alerts.length} alertas activas en tu agencia.</p>

      {alerts.length === 0 ? (
        <EmptyState icon="🔔" title="Todo en orden" message="No hay alertas pendientes." />
      ) : (
        <Card>
          {alerts.map((a) => (
            <Link key={a.id} to={a.to} className="alert-row" style={{ padding: 'var(--sp-3)' }}>
              <span className="row">
                <span>{SEVERITY_ICON[a.severity]}</span>
                <span>{a.text}</span>
              </span>
              <span className="field__hint">Ver →</span>
            </Link>
          ))}
        </Card>
      )}
    </div>
  )
}
