import { useMemo, useState } from 'react'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import PaymentFormModal from './PaymentFormModal'
import { updateClient } from '../../features/clients/clientsApi'
import { PAYMENT_STATUS, money } from '../../features/finance/constants'
import '../dashboard.css'
import './finance.css'

const thisYear = () => String(new Date().getFullYear())

export default function FinancePage() {
  const { role, user } = useAuth()
  const { agencyId } = useTenant()
  const { docs: payments, loading } = useCollection('payments')
  const { docs: clients, loading: l2 } = useCollection('clients')

  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)

  const clientName = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c.name])),
    [clients],
  )

  const totals = useMemo(() => {
    const yr = thisYear()
    const paidYear = payments.filter((p) => p.status === 'pagado' && p.date?.slice(0, 4) === yr)
      .reduce((a, p) => a + Number(p.amount || 0), 0)
    const ym = new Date().toISOString().slice(0, 7)
    const paidMonth = payments.filter((p) => p.status === 'pagado' && p.date?.slice(0, 7) === ym)
      .reduce((a, p) => a + Number(p.amount || 0), 0)
    const overdue = payments.filter((p) => p.status === 'vencido')
    const projected = clients.reduce((a, c) => a + Number(c.monthlyValue || 0), 0)
    return { paidYear, paidMonth, overdue, projected }
  }, [payments, clients])

  if (loading || l2) return <Spinner full />

  const canWrite = can(role, 'finance', 'edit')
  const sortedPayments = [...payments].sort((a, b) => (a.date < b.date ? 1 : -1))

  async function saveCost(client, value) {
    const internalCost = value === '' ? null : Number(value)
    if (internalCost === (client.internalCost ?? null)) return
    await updateClient(agencyId, client.id, { ...client, internalCost }, user.uid)
  }

  const kpis = [
    { label: 'Facturación mensual', value: money(totals.paidMonth) },
    { label: 'Facturación anual', value: money(totals.paidYear) },
    { label: 'Ingresos proyectados', value: money(totals.projected) },
    { label: 'Clientes morosos', value: totals.overdue.length },
  ]

  return (
    <div className="page">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="page__title">Finanzas</h1>
          <p className="page__subtitle">Pagos, facturación y rentabilidad.</p>
        </div>
        {canWrite && <Button onClick={() => setCreating(true)}>+ Registrar pago</Button>}
      </div>

      <div className="kpi-grid">
        {kpis.map((k) => (
          <Card key={k.label} className="kpi">
            <div className="kpi__label">{k.label}</div>
            <div className="kpi__value">{k.value}</div>
          </Card>
        ))}
      </div>

      {/* Payments */}
      <div className="finance-section">
        <div className="finance-section__title">Pagos</div>
        <Card>
          {sortedPayments.length === 0 ? (
            <EmptyState icon="💳" title="Sin pagos" message="Aún no hay pagos registrados." />
          ) : (
            <table className="ftable">
              <thead>
                <tr>
                  <th>Fecha</th><th>Cliente</th><th>Concepto</th>
                  <th className="num">Monto</th><th>Estado</th><th></th>
                </tr>
              </thead>
              <tbody>
                {sortedPayments.map((p) => (
                  <tr key={p.id}>
                    <td>{p.date}</td>
                    <td>{clientName[p.clientId] || '—'}</td>
                    <td>{p.concept || '—'}</td>
                    <td className="num">{money(p.amount)}</td>
                    <td><Badge variant={PAYMENT_STATUS[p.status]?.badge}>{PAYMENT_STATUS[p.status]?.label}</Badge></td>
                    <td className="num">
                      {canWrite && <Button variant="ghost" onClick={() => setEditing(p)}>✏️</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      {/* Profitability */}
      <div className="finance-section">
        <div className="finance-section__title">Rentabilidad por cliente</div>
        <Card>
          <table className="ftable">
            <thead>
              <tr>
                <th>Cliente</th>
                <th className="num">Pago mensual</th>
                <th className="num">Costo operativo</th>
                <th className="num">Ganancia</th>
                <th className="num">Margen</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => {
                const revenue = Number(c.monthlyValue || 0)
                const cost = Number(c.internalCost || 0)
                const profit = revenue - cost
                const margin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0
                return (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td className="num">{money(revenue)}</td>
                    <td className="num">
                      {canWrite ? (
                        <input
                          className="inline-num"
                          type="number"
                          min="0"
                          defaultValue={c.internalCost ?? ''}
                          onBlur={(e) => saveCost(c, e.target.value)}
                        />
                      ) : money(cost)}
                    </td>
                    <td className="num">{money(profit)}</td>
                    <td className={`num ${profit >= 0 ? 'margin-pos' : 'margin-neg'}`}>{margin}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      </div>

      {creating && <PaymentFormModal open clients={clients} onClose={() => setCreating(false)} />}
      {editing && <PaymentFormModal open payment={editing} clients={clients} onClose={() => setEditing(null)} />}
    </div>
  )
}
