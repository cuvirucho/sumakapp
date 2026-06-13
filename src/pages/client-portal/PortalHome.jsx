import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card'

const SECTIONS = [
  { to: 'content', icon: '🗓️', title: 'Contenido', desc: 'Revisa y aprueba tus publicaciones.' },
  { to: 'metrics', icon: '📈', title: 'Métricas', desc: 'Evolución de tus redes sociales.' },
  { to: 'report', icon: '📄', title: 'Reporte', desc: 'Resumen mensual descargable en PDF.' },
  { to: 'billing', icon: '🧾', title: 'Plan y facturas', desc: 'Consumo del plan y estado de pagos.' },
]

export default function PortalHome() {
  return (
    <div className="page">
      <h1 className="page__title">Bienvenido a tu portal</h1>
      <p className="page__subtitle">Todo sobre tu marca en un solo lugar.</p>

      <div
        style={{
          display: 'grid',
          gap: 'var(--sp-4)',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        }}
      >
        {SECTIONS.map((s) => (
          <Link key={s.to} to={s.to}>
            <Card style={{ padding: 'var(--sp-5)' }}>
              <div style={{ fontSize: 28 }}>{s.icon}</div>
              <h3 style={{ marginTop: 'var(--sp-2)', fontWeight: 700 }}>{s.title}</h3>
              <p style={{ color: 'var(--text-muted)' }}>{s.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
