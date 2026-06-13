import { useMemo, useState } from 'react'
import { where } from 'firebase/firestore'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Select from '../../components/ui/Select'
import Field from '../../components/ui/Field'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import { NETWORKS, networkById } from '../../features/metrics/constants'
import '../dashboard.css'

export default function PortalMetrics() {
  const { clientId } = useAuth()
  // clientId filter is required by the security rules for a client read.
  const constraints = useMemo(
    () => (clientId ? [where('clientId', '==', clientId)] : []),
    [clientId],
  )
  const { docs: metrics, loading } = useCollection('metrics', constraints)
  const [network, setNetwork] = useState('instagram')
  const net = networkById(network)

  const series = useMemo(
    () =>
      metrics
        .filter((m) => m.network === network)
        .sort((a, b) => (a.ym < b.ym ? -1 : 1))
        .map((m) => ({ name: m.ym, ...m.values })),
    [metrics, network],
  )

  if (loading) return <Spinner full />

  return (
    <div className="page">
      <h1 className="page__title">Tus métricas</h1>
      <p className="page__subtitle">Evolución del rendimiento de tus redes.</p>

      <Card style={{ padding: 'var(--sp-4)', marginBottom: 'var(--sp-5)', maxWidth: 320 }}>
        <Field label="Red social">
          <Select value={network} onChange={(e) => setNetwork(e.target.value)}
            options={NETWORKS.map((n) => ({ value: n.id, label: `${n.icon} ${n.label}` }))} />
        </Field>
      </Card>

      <Card className="chart-card">
        <h3>Tendencia · {net.label}</h3>
        {series.length === 0 ? (
          <EmptyState icon="📈" title="Sin datos" message="Aún no hay métricas registradas para esta red." />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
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
    </div>
  )
}
