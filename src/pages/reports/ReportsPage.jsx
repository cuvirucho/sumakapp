import { useMemo, useState } from 'react'
import { useCollection } from '../../hooks/useCollection'
import { useTenant } from '../../context/TenantContext'
import Card from '../../components/ui/Card'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { NETWORKS } from '../../features/metrics/constants'
import { PLATFORMS } from '../../features/content/constants'
import './reports.css'

const thisYm = () => new Date().toISOString().slice(0, 7)
const prevYm = (ym) => {
  const [y, m] = ym.split('-').map(Number)
  const d = new Date(y, m - 2, 1)
  return d.toISOString().slice(0, 7)
}
const delta = (cur, prev) => {
  if (!prev) return null
  return Math.round(((cur - prev) / prev) * 100)
}

export default function ReportsPage() {
  const { agency } = useTenant()
  const { docs: clients, loading } = useCollection('clients')
  const { docs: metrics, loading: l2 } = useCollection('metrics')
  const { docs: content, loading: l3 } = useCollection('content')

  const [clientId, setClientId] = useState('')
  const [ym, setYm] = useState(thisYm())

  const client = clients.find((c) => c.id === clientId)
  const prev = prevYm(ym)

  const report = useMemo(() => {
    if (!clientId) return null
    const networks = NETWORKS.map((net) => {
      const cur = metrics.find((m) => m.clientId === clientId && m.network === net.id && m.ym === ym)
      const old = metrics.find((m) => m.clientId === clientId && m.network === net.id && m.ym === prev)
      if (!cur) return null
      return {
        net,
        fields: net.fields.map((f) => ({
          label: f.label,
          value: cur.values?.[f.key] ?? 0,
          delta: delta(cur.values?.[f.key] ?? 0, old?.values?.[f.key]),
        })),
      }
    }).filter(Boolean)

    const posts = content.filter(
      (c) => c.clientId === clientId && c.date?.slice(0, 7) === ym && c.status === 'publicado',
    )
    const byPlatform = PLATFORMS.map((p) => ({
      label: p.label,
      count: posts.filter((x) => x.platform === p.id).length,
    })).filter((x) => x.count > 0)

    return { networks, postsCount: posts.length, byPlatform }
  }, [clientId, ym, prev, metrics, content])

  if (loading || l2 || l3) return <Spinner full />

  return (
    <div className="page">
      <div className="row no-print" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="page__title">Reportes</h1>
          <p className="page__subtitle">Genera un reporte profesional listo para imprimir o guardar en PDF.</p>
        </div>
        {report && <Button onClick={() => window.print()}>🖨️ Imprimir / PDF</Button>}
      </div>

      <Card className="no-print" style={{ padding: 'var(--sp-4)', marginBottom: 'var(--sp-5)' }}>
        <div className="form-grid">
          <Field label="Cliente">
            <Select value={clientId} onChange={(e) => setClientId(e.target.value)}
              options={clients.map((c) => ({ value: c.id, label: c.name }))} placeholder="Selecciona un cliente" />
          </Field>
          <Field label="Mes" type="month" value={ym} onChange={(e) => setYm(e.target.value)} />
        </div>
      </Card>

      {!clientId ? (
        <EmptyState icon="📄" title="Selecciona un cliente" message="Elige un cliente y un mes para generar su reporte." />
      ) : (
        <div className="report">
          <div className="report__header">
            {client?.logoUrl && <img className="report__logo" src={client.logoUrl} alt="" />}
            <div>
              <div className="report__title">{client?.name}</div>
              <div className="report__sub">
                Reporte de resultados · {ym} · {agency?.name}
              </div>
            </div>
          </div>

          <div className="report__section">
            <h3>Resumen de publicaciones</h3>
            <p>{report.postsCount} publicaciones realizadas este mes.</p>
            {report.byPlatform.length > 0 && (
              <ul>
                {report.byPlatform.map((p) => (
                  <li key={p.label}>{p.label}: {p.count}</li>
                ))}
              </ul>
            )}
          </div>

          {report.networks.map(({ net, fields }) => (
            <div key={net.id} className="report__section">
              <h3>{net.icon} {net.label}</h3>
              <div className="report__metrics">
                {fields.map((f) => (
                  <div key={f.label} className="report__metric">
                    <b>{Number(f.value).toLocaleString()}</b>
                    <span>{f.label}</span>
                    {f.delta != null && (
                      <div className={f.delta >= 0 ? 'report__delta-pos' : 'report__delta-neg'}>
                        {f.delta >= 0 ? '▲' : '▼'} {Math.abs(f.delta)}% vs mes anterior
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {report.networks.length === 0 && (
            <p className="field__hint">No hay métricas registradas para este mes. Captúralas en la sección Métricas.</p>
          )}

          <div className="report__section">
            <h3>Recomendaciones</h3>
            <p className="field__hint">
              Añade aquí las observaciones estratégicas del mes. (La generación con IA llega en la Fase 8.)
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
