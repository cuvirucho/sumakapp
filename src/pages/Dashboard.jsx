import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ResponsiveContainer,
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import { useCollection } from '../hooks/useCollection'
import { useAuth } from '../context/AuthContext'
import { useTenant } from '../context/TenantContext'
import { computeHealth, HEALTH_META } from '../features/health/health'
import { money } from '../features/finance/constants'
import './dashboard.css'

const ymKey = (d) => {
  const dt = typeof d === 'string' ? new Date(d) : d
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`
}
function lastMonths(n) {
  const out = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    out.push({ key: ymKey(d), label: d.toLocaleDateString('es', { month: 'short' }) })
  }
  return out
}
const toDate = (ts) => (ts?.toDate ? ts.toDate() : ts ? new Date(ts) : null)

export default function Dashboard() {
  const { user } = useAuth()
  const { agency } = useTenant()
  const { docs: clients, loading: l1 } = useCollection('clients')
  const { docs: prospects, loading: l2 } = useCollection('prospects')
  const { docs: content, loading: l3 } = useCollection('content')
  const { docs: payments, loading: l4 } = useCollection('payments')
  // Captured once so the render stays pure (react-hooks/purity).
  const [now] = useState(() => Date.now())

  const data = useMemo(() => {
    const months = lastMonths(6)
    const thisYm = ymKey(new Date())

    const active = clients.filter((c) => c.status === 'active').length
    const suspended = clients.filter((c) => c.status === 'suspended').length
    const newThisMonth = clients.filter((c) => ymKey(toDate(c.createdAt) || new Date(0)) === thisYm).length

    const billingThisMonth = payments
      .filter((p) => p.status === 'pagado' && p.date && ymKey(p.date) === thisYm)
      .reduce((a, p) => a + Number(p.amount || 0), 0)
    const pendingPay = payments.filter((p) => p.status !== 'pagado')
      .reduce((a, p) => a + Number(p.amount || 0), 0)
    const billingYear = payments
      .filter((p) => p.status === 'pagado' && p.date && p.date.slice(0, 4) === String(new Date().getFullYear()))
      .reduce((a, p) => a + Number(p.amount || 0), 0)

    const soon = clients.filter((c) => {
      if (!c.renewalDate) return false
      const days = (new Date(c.renewalDate) - now) / 86400000
      return days >= 0 && days <= 30
    }).length

    const pendingPosts = content.filter((c) => !['publicado', 'programado'].includes(c.status)).length
    const donePosts = content.filter((c) => c.status === 'publicado').length

    // Charts
    const billingByMonth = months.map((m) => ({
      name: m.label,
      Facturación: payments
        .filter((p) => p.status === 'pagado' && p.date && ymKey(p.date) === m.key)
        .reduce((a, p) => a + Number(p.amount || 0), 0),
    }))
    const clientsByMonth = months.map((m, i) => {
      const upTo = clients.filter((c) => {
        const cd = toDate(c.createdAt)
        return cd ? ymKey(cd) <= m.key : true
      }).length
      return { name: m.label, Clientes: upTo || (i === months.length - 1 ? clients.length : 0) }
    })
    const postsByMonth = months.map((m) => ({
      name: m.label,
      Publicaciones: content.filter((c) => c.date && ymKey(c.date) === m.key && c.status === 'publicado').length,
    }))

    // Health alerts
    const payByClient = {}
    for (const p of payments) (payByClient[p.clientId] ||= []).push(p)
    const atRisk = clients
      .map((c) => ({ client: c, ...computeHealth(c, payByClient[c.id] || []) }))
      .filter((h) => h.level !== 'excelente')
      .sort((a, b) => a.score - b.score)
      .slice(0, 6)

    return {
      active, suspended, newThisMonth, prospects: prospects.length,
      billingThisMonth, billingYear, pendingPay, soon, pendingPosts, donePosts,
      billingByMonth, clientsByMonth, postsByMonth, atRisk,
    }
  }, [clients, prospects, content, payments, now])

  if (l1 || l2 || l3 || l4) return <Spinner full />

  const name = user?.displayName || user?.email?.split('@')[0] || ''
  const kpis = [
    { label: 'Clientes activos', value: data.active },
    { label: 'Suspendidos', value: data.suspended },
    { label: 'Nuevos (mes)', value: data.newThisMonth },
    { label: 'Prospectos', value: data.prospects },
    { label: 'Facturación mensual', value: money(data.billingThisMonth) },
    { label: 'Facturación anual', value: money(data.billingYear) },
    { label: 'Pagos pendientes', value: money(data.pendingPay) },
    { label: 'Contratos por vencer', value: data.soon },
    { label: 'Publicaciones pendientes', value: data.pendingPosts },
    { label: 'Publicaciones realizadas', value: data.donePosts },
  ]

  return (
    <div className="page">
      <h1 className="page__title">Hola{name ? `, ${name}` : ''} 👋</h1>
      <p className="page__subtitle">
        {agency?.name ? `Panel ejecutivo de ${agency.name}.` : 'Panel ejecutivo de tu agencia.'}
      </p>

      <div className="kpi-grid">
        {kpis.map((k) => (
          <Card key={k.label} className="kpi">
            <div className="kpi__label">{k.label}</div>
            <div className="kpi__value">{k.value}</div>
          </Card>
        ))}
      </div>

      <div className="charts-grid">
        <Card className="chart-card">
          <h3>Facturación mensual</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.billingByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" />
              <Tooltip />
              <Bar dataKey="Facturación" fill="var(--brand-600)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="chart-card">
          <h3>Crecimiento de clientes</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.clientsByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" />
              <Tooltip />
              <Line type="monotone" dataKey="Clientes" stroke="var(--brand-600)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="chart-card">
          <h3>Publicaciones por mes</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.postsByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" />
              <Tooltip />
              <Bar dataKey="Publicaciones" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="chart-card">
          <h3>Salud de clientes · alertas</h3>
          {data.atRisk.length === 0 ? (
            <p className="field__hint">Todos los clientes están en buen estado 🎉</p>
          ) : (
            data.atRisk.map((h) => (
              <div key={h.client.id} className="alert-row">
                <Link to={`/clients/${h.client.id}`}>{h.client.name}</Link>
                <Badge variant={HEALTH_META[h.level].badge}>
                  {HEALTH_META[h.level].icon} {h.score}
                </Badge>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  )
}
