import { useMemo, useState } from 'react'
import { where } from 'firebase/firestore'
import { useCollection } from '../../hooks/useCollection'
import { useDoc } from '../../hooks/useDoc'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import Card from '../../components/ui/Card'
import Field from '../../components/ui/Field'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import { NETWORKS } from '../../features/metrics/constants'
import { PLATFORMS } from '../../features/content/constants'
import '../reports/reports.css'

const thisYm = () => new Date().toISOString().slice(0, 7)
const prevYm = (ym) => {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 2, 1).toISOString().slice(0, 7)
}
const delta = (cur, prev) => (prev ? Math.round(((cur - prev) / prev) * 100) : null)

export default function PortalReport() {
  const { clientId } = useAuth()
  const { agency } = useTenant()
  const { data: client, loading } = useDoc('clients', clientId)
  const c1 = useMemo(() => (clientId ? [where('clientId', '==', clientId)] : []), [clientId])
  const { docs: metrics, loading: l2 } = useCollection('metrics', c1)
  const { docs: content, loading: l3 } = useCollection('content', c1)
  const [ym, setYm] = useState(thisYm())
  const prev = prevYm(ym)

  const report = useMemo(() => {
    const networks = NETWORKS.map((net) => {
      const cur = metrics.find((m) => m.network === net.id && m.ym === ym)
      const old = metrics.find((m) => m.network === net.id && m.ym === prev)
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
    const posts = content.filter((x) => x.date?.slice(0, 7) === ym && x.status === 'publicado')
    const byPlatform = PLATFORMS.map((p) => ({
      label: p.label, count: posts.filter((x) => x.platform === p.id).length,
    })).filter((x) => x.count > 0)
    return { networks, postsCount: posts.length, byPlatform }
  }, [metrics, content, ym, prev])

  if (loading || l2 || l3) return <Spinner full />

  return (
    <div className="page">
      <div className="row no-print" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="page__title">Tu reporte</h1>
          <p className="page__subtitle">Descarga el resumen mensual de tus resultados.</p>
        </div>
        <Button onClick={() => window.print()}>🖨️ Imprimir / PDF</Button>
      </div>

      <Card className="no-print" style={{ padding: 'var(--sp-4)', marginBottom: 'var(--sp-5)', maxWidth: 320 }}>
        <Field label="Mes" type="month" value={ym} onChange={(e) => setYm(e.target.value)} />
      </Card>

      <div className="report">
        <div className="report__header">
          {client?.logoUrl && <img className="report__logo" src={client.logoUrl} alt="" />}
          <div>
            <div className="report__title">{client?.name}</div>
            <div className="report__sub">Reporte de resultados · {ym} · {agency?.name}</div>
          </div>
        </div>

        <div className="report__section">
          <h3>Resumen de publicaciones</h3>
          <p>{report.postsCount} publicaciones realizadas este mes.</p>
          {report.byPlatform.length > 0 && (
            <ul>{report.byPlatform.map((p) => <li key={p.label}>{p.label}: {p.count}</li>)}</ul>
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
          <p className="field__hint">Aún no hay métricas registradas para este mes.</p>
        )}
      </div>
    </div>
  )
}
