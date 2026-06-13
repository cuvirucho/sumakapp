import { useState } from 'react'
import { updateDoc } from 'firebase/firestore'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import { agencyDoc } from '../../firebase/db'
import { uploadFile } from '../../firebase/storage'
import Card from '../../components/ui/Card'
import Field from '../../components/ui/Field'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import Tabs from '../../components/ui/Tabs'
import Spinner from '../../components/ui/Spinner'
import Select from '../../components/ui/Select'
import TeamUserModal from './TeamUserModal'
import TeamMemberModal from './TeamMemberModal'
import { CURRENCIES, TIMEZONES } from './options'
import { ROLE_LABELS } from '../../rbac/permissions'
import './settings.css'

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'team', label: 'Equipo' },
]

export default function SettingsPage() {
  const { role } = useAuth()
  const { agencyId, agency } = useTenant()
  const [tab, setTab] = useState('general')

  return (
    <div className="page">
      <h1 className="page__title">Configuración</h1>
      <p className="page__subtitle">Datos de la agencia y gestión del equipo.</p>

      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === 'general' && (
        <GeneralTab agencyId={agencyId} agency={agency} canEdit={can(role, 'settings', 'edit')} />
      )}
      {tab === 'team' && <TeamTab role={role} />}
    </div>
  )
}

function GeneralTab({ agencyId, agency, canEdit }) {
  const [name, setName] = useState(agency?.name || '')
  const [primary, setPrimary] = useState(agency?.colors?.primary || '#6366f1')
  const [timezone, setTimezone] = useState(agency?.timezone || 'America/Mexico_City')
  const [currency, setCurrency] = useState(agency?.currency || 'MXN')
  const [logo, setLogo] = useState(null)
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  async function save() {
    setSaving(true)
    setDone(false)
    const patch = { name, colors: { ...(agency?.colors || {}), primary }, timezone, currency }
    if (logo) {
      patch.logoUrl = await uploadFile(agencyId, ['branding', `logo_${Date.now()}`], logo)
    }
    await updateDoc(agencyDoc(agencyId), patch)
    setSaving(false)
    setDone(true)
  }

  return (
    <div className="settings-section">
      <div className="row">
        <Avatar name={agency?.name} src={agency?.logoUrl} size={56} />
        <strong>{agency?.name}</strong>
      </div>
      <Field label="Nombre de la agencia" value={name} onChange={(e) => setName(e.target.value)} disabled={!canEdit} />
      <Field label="Color de marca">
        <div className="row">
          <input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} disabled={!canEdit} />
          <code>{primary}</code>
        </div>
      </Field>
      <Field label="Logo" type="file" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} disabled={!canEdit} />
      <div className="form-grid">
        <Field label="Zona horaria">
          <Select value={timezone} onChange={(e) => setTimezone(e.target.value)} options={TIMEZONES} disabled={!canEdit} />
        </Field>
        <Field label="Moneda">
          <Select value={currency} onChange={(e) => setCurrency(e.target.value)} options={CURRENCIES} disabled={!canEdit} />
        </Field>
      </div>
      {canEdit && (
        <div>
          <Button onClick={save} disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</Button>
          {done && <span style={{ marginLeft: 'var(--sp-3)', color: 'var(--success)' }}>✓ Guardado</span>}
        </div>
      )}
    </div>
  )
}

function TeamTab({ role }) {
  const { docs: users, loading } = useCollection('users')
  const [open, setOpen] = useState(false)
  const [member, setMember] = useState(null)
  const isSuperAdmin = role === 'super_admin'

  if (loading) return <Spinner full />

  return (
    <div className="settings-section">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong>{users.length} miembros</strong>
        {isSuperAdmin && <Button onClick={() => setOpen(true)}>+ Nuevo usuario</Button>}
      </div>

      {!isSuperAdmin && (
        <p className="notice">Solo el Super Administrador puede crear nuevos usuarios.</p>
      )}

      <Card>
        <div className="team-list">
          {users.map((u) => (
            <div
              key={u.id}
              className="team-row"
              style={{ cursor: isSuperAdmin ? 'pointer' : 'default' }}
              onClick={() => isSuperAdmin && setMember(u)}
            >
              <Avatar name={u.name || u.email} />
              <div className="team-row__meta">
                <div className="team-row__name">{u.name || u.email}</div>
                <div className="team-row__email">{u.email}</div>
              </div>
              {u.active === false && <Badge variant="danger">Inactivo</Badge>}
              <Badge>{ROLE_LABELS[u.role] || u.role}</Badge>
            </div>
          ))}
        </div>
      </Card>

      {open && <TeamUserModal open onClose={() => setOpen(false)} />}
      {member && <TeamMemberModal member={member} onClose={() => setMember(null)} />}
    </div>
  )
}
