import { useState } from 'react'
import Field from '../../../components/ui/Field'
import Button from '../../../components/ui/Button'
import { useAuth } from '../../../context/AuthContext'
import { useTenant } from '../../../context/TenantContext'
import { updateClientSection } from '../../../features/clients/clientsApi'
import { SOCIAL_FIELDS } from '../../../features/clients/constants'

const hasAny = (socials) =>
  SOCIAL_FIELDS.some((f) => (socials?.[f.key] || '').trim() !== '')

export default function SocialsTab({ client, canEdit }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const [socials, setSocials] = useState(() => ({ ...(client.socials || {}) }))
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(() => !hasAny(client.socials))
  const set = (k) => (e) => setSocials((s) => ({ ...s, [k]: e.target.value }))

  async function save() {
    setSaving(true)
    await updateClientSection(agencyId, client.id, { socials }, user.uid)
    setSaving(false)
    setEditing(false)
  }

  if (!editing) {
    const filled = SOCIAL_FIELDS.filter((f) => (socials[f.key] || '').trim() !== '')
    return (
      <div className="tab-section">
        <dl className="socials-view">
          {filled.map((f) => (
            <div key={f.key} className="socials-view__row">
              <dt>{f.label}</dt>
              <dd>
                <a href={socials[f.key]} target="_blank" rel="noreferrer">
                  {socials[f.key]}
                </a>
              </dd>
            </div>
          ))}
        </dl>
        {canEdit && (
          <div>
            <Button onClick={() => setEditing(true)}>Editar redes</Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="tab-section">
      {SOCIAL_FIELDS.map((f) => (
        <Field
          key={f.key}
          label={f.label}
          value={socials[f.key] || ''}
          onChange={set(f.key)}
          placeholder="https://"
          disabled={!canEdit}
        />
      ))}
      {canEdit && (
        <div>
          <Button onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
        </div>
      )}
    </div>
  )
}
