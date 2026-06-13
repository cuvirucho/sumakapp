import { useState } from 'react'
import Field from '../../../components/ui/Field'
import Select from '../../../components/ui/Select'
import Button from '../../../components/ui/Button'
import ProgressBar from '../../../components/ui/ProgressBar'
import { useAuth } from '../../../context/AuthContext'
import { useTenant } from '../../../context/TenantContext'
import { updateClientSection } from '../../../features/clients/clientsApi'
import { QUOTA_FIELDS, PLAN_OPTIONS, PLAN_TIERS } from '../../../features/clients/constants'

const hasPlan = (plan = {}) => Object.keys(plan.quotas || {}).length > 0

export default function PlanTab({ client, canEdit }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const plan = client.plan || {}
  const quotas = plan.quotas || {}
  const used = plan.used || {}

  const [tier, setTier] = useState(plan.tier || 'basico')
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(QUOTA_FIELDS.map((q) => [q.key, quotas[q.key] ?? ''])),
  )
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(() => !hasPlan(plan))
  const setQuota = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }))

  async function save() {
    setSaving(true)
    const nextQuotas = Object.fromEntries(
      QUOTA_FIELDS.map((q) => [q.key, draft[q.key] === '' ? 0 : Number(draft[q.key])]),
    )
    await updateClientSection(
      agencyId,
      client.id,
      { plan: { ...plan, tier, quotas: nextQuotas } },
      user.uid,
    )
    setSaving(false)
    setEditing(false)
  }

  return (
    <div className="tab-section">
      {!editing && (
        <div className="socials-view">
          <div className="socials-view__row">
            <dt>Nivel de plan</dt>
            <dd>{PLAN_TIERS[plan.tier] || plan.tier || '—'}</dd>
          </div>
        </div>
      )}

      {/* Live quota progress */}
      {!editing && (
        <div className="stack">
          {QUOTA_FIELDS.map((q) => (
            <ProgressBar
              key={q.key}
              label={q.label}
              used={Number(used[q.key] || 0)}
              total={Number(quotas[q.key] || 0)}
            />
          ))}
        </div>
      )}

      {canEdit && !editing && (
        <div>
          <Button onClick={() => setEditing(true)}>Modificar plan</Button>
        </div>
      )}

      {canEdit && editing && (
        <>
          <hr style={{ border: 0, borderTop: '1px solid var(--border)', width: '100%' }} />
          <Field label="Nivel de plan">
            <Select value={tier} onChange={(e) => setTier(e.target.value)} options={PLAN_OPTIONS} />
          </Field>
          <div className="form-grid">
            {QUOTA_FIELDS.map((q) => (
              <Field
                key={q.key}
                label={q.label}
                type="number"
                min="0"
                value={draft[q.key]}
                onChange={setQuota(q.key)}
              />
            ))}
          </div>
          <div>
            <Button onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar plan'}</Button>
          </div>
        </>
      )}
    </div>
  )
}
