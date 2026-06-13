import { useMemo } from 'react'
import { where } from 'firebase/firestore'
import { useCollection } from '../../hooks/useCollection'
import { useDoc } from '../../hooks/useDoc'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import ProgressBar from '../../components/ui/ProgressBar'
import { PAYMENT_STATUS, money } from '../../features/finance/constants'
import { QUOTA_FIELDS, PLAN_TIERS } from '../../features/clients/constants'
import '../finance/finance.css'

export default function PortalBilling() {
  const { clientId } = useAuth()
  const { data: client, loading } = useDoc('clients', clientId)
  const constraints = useMemo(
    () => (clientId ? [where('clientId', '==', clientId)] : []),
    [clientId],
  )
  const { docs: payments, loading: l2 } = useCollection('payments', constraints)

  if (loading || l2) return <Spinner full />

  const plan = client?.plan || {}
  const quotas = plan.quotas || {}
  const used = plan.used || {}
  const sorted = [...payments].sort((a, b) => (a.date < b.date ? 1 : -1))

  return (
    <div className="page">
      <h1 className="page__title">Tu plan y facturas</h1>
      <p className="page__subtitle">Estado de tu plan, consumo y pagos.</p>

      {/* Plan */}
      <Card style={{ padding: 'var(--sp-5)', marginBottom: 'var(--sp-5)' }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 'var(--sp-4)' }}>
          <strong>Plan {PLAN_TIERS[plan.tier] || '—'}</strong>
          {client?.monthlyValue != null && <span>{money(client.monthlyValue)} / mes</span>}
        </div>
        <div className="stack">
          {QUOTA_FIELDS.filter((q) => quotas[q.key] > 0).map((q) => (
            <ProgressBar key={q.key} label={q.label} used={Number(used[q.key] || 0)} total={Number(quotas[q.key])} />
          ))}
          {QUOTA_FIELDS.every((q) => !quotas[q.key]) && (
            <p className="field__hint">Tu plan aún no tiene cuotas configuradas.</p>
          )}
        </div>
      </Card>

      {/* Payments */}
      <Card>
        {sorted.length === 0 ? (
          <EmptyState icon="🧾" title="Sin facturas" message="Aún no hay pagos registrados." />
        ) : (
          <table className="ftable">
            <thead>
              <tr><th>Fecha</th><th>Concepto</th><th className="num">Monto</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr key={p.id}>
                  <td>{p.date}</td>
                  <td>{p.concept || '—'}</td>
                  <td className="num">{money(p.amount)}</td>
                  <td><Badge variant={PAYMENT_STATUS[p.status]?.badge}>{PAYMENT_STATUS[p.status]?.label}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
