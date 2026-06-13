import Card from '../components/ui/Card'

/**
 * Generic module placeholder used while each feature module is built out
 * in later roadmap phases (Fases 2–9).
 */
export default function Placeholder({ title, subtitle, phase }) {
  return (
    <div className="page">
      <h1 className="page__title">{title}</h1>
      <p className="page__subtitle">{subtitle}</p>
      <Card style={{ padding: 'var(--sp-6)' }}>
        <p style={{ color: 'var(--text-muted)' }}>
          Módulo en construcción{phase ? ` — planificado para la ${phase}.` : '.'} El
          shell, la navegación y los permisos ya están activos.
        </p>
      </Card>
    </div>
  )
}
