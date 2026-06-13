import { useMemo, useState } from 'react'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import Card from '../../components/ui/Card'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { NETWORKS, networkById } from '../../features/metrics/constants'
import { saveMetrics } from '../../features/metrics/metricsApi'
import '../dashboard.css'

const thisYm = () => new Date().toISOString().slice(0, 7)

export default function MetricsPage() {
  const { role, user } = useAuth()
  const { agencyId } = useTenant()
  const { docs: clients, loading } = useCollection('clients')
  const { docs: metrics, loading: l2 } = useCollection('metrics')

  const [clientId, setClientId] = useState('')
  const [network, setNetwork] = useState('instagram')
  const [ym, setYm] = useState(thisYm())
  const [draft, setDraft] = useState({})
  const [saving, setSaving] = useState(false)

  const net = networkById(network)
  const canEdit = can(role, 'metrics', 'edit')

  // Series for the selected client+network across months.
  const series = useMemo(() => {
    return metrics
      .filter((m) => m.clientId === clientId && m.network === network)
      .sort((a, b) => (a.ym < b.ym ? -1 : 1))
      .map((m) => ({ name: m.ym, ...m.values }))
  }, [metrics, clientId, network])

  // Load existing values for the chosen month into the draft when context changes.
  const current = metrics.find(
    (m) => m.clientId === clientId && m.network === network && m.ym === ym,
  )

  function fieldValue(key) {
    if (key in draft) return draft[key]
    return current?.values?.[key] ?? ''
  }

  async function handleSave() {
    setSaving(true)
    const values = {}
    for (const f of net.fields) values[f.key] = Number(fieldValue(f.key) || 0)
    await saveMetrics(agencyId, { clientId, ym, network, values }, user.uid)
    setDraft({})
    setSaving(false)
  }

  if (loading || l2) return <Spinner full />

  return (
    <div className="page">
      <h1 className="page__title">Métricas y Analíticas</h1>
      <p className="page__subtitle">Rendimiento por cliente y red social.</p>

      <Card style={{ padding: 'var(--sp-4)', marginBottom: 'var(--sp-5)' }}>
        <div className="form-grid">
          <Field label="Cliente">
            <Select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              options={clients.map((c) => ({ value: c.id, label: c.name }))}
              placeholder="Selecciona un cliente"
            />
          </Field>
          <Field label="Red social">
            <Select
              value={network}
              onChange={(e) => setNetwork(e.target.value)}
              options={NETWORKS.map((n) => ({ value: n.id, label: `${n.icon} ${n.label}` }))}
            />
          </Field>
        </div>
      </Card>

      {!clientId ? (
        <EmptyState icon="📈" title="Selecciona un cliente" message="Elige un cliente para ver y registrar sus métricas." />
      ) : (
        <div className="charts-grid">
          <Card className="chart-card">
            <h3>Tendencia · {net.label}</h3>
            {series.length === 0 ? (
              <p className="field__hint">Sin datos registrados todavía.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip />
                  <Legend />
                  {net.fields.map((f, i) => (
                    <Line key={f.key} type="monotone" dataKey={f.key} name={f.label}
                      stroke={['#6366f1', '#0ea5e9', '#16a34a', '#d97706'][i % 4]} strokeWidth={2} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card className="chart-card">
            <h3>Registrar métricas</h3>
            <Field label="Mes" type="month" value={ym} onChange={(e) => { setYm(e.target.value); setDraft({}) }} />
            <div className="form-grid" style={{ marginTop: 'var(--sp-3)' }}>
              {net.fields.map((f) => (
                <Field
                  key={f.key}
                  label={f.label}
                  type="number"
                  value={fieldValue(f.key)}
                  onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                  disabled={!canEdit}
                />
              ))}
            </div>
            {canEdit && (
              <div style={{ marginTop: 'var(--sp-4)' }}>
                <Button onClick={handleSave} disabled={saving}>{saving ? 'Guardando…' : 'Guardar métricas'}</Button>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
