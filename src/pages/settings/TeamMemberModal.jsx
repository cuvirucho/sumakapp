import { useState } from 'react'
import { updateDoc } from 'firebase/firestore'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { agencySubDoc } from '../../firebase/db'
import { setUserRole, setUserActive } from '../../firebase/functions'
import { ROLE_LABELS } from '../../rbac/permissions'

const ROLE_OPTIONS = Object.entries(ROLE_LABELS)
  .filter(([id]) => id !== 'client')
  .map(([value, label]) => ({ value, label }))

/** Manage an existing team member: change role and enable/disable account. */
export default function TeamMemberModal({ member, onClose }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const isSelf = member.id === user.uid

  const [role, setRole] = useState(member.role)
  const [active, setActive] = useState(member.active !== false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const isClientUser = member.role === 'client'

  async function handleSave() {
    setError('')
    setSaving(true)
    try {
      if (!isSelf && !isClientUser && role !== member.role) {
        await setUserRole({ uid: member.id, role, agencyId })
        await updateDoc(agencySubDoc(agencyId, 'users', member.id), { role })
      }
      if (!isSelf && active !== (member.active !== false)) {
        await setUserActive({ uid: member.id, active })
      }
      onClose()
    } catch (err) {
      setError(mapError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open title={member.name || member.email} onClose={onClose}>
      <div className="stack">
        <div className="team-row__email">{member.email}</div>

        {isSelf && <p className="form-error">No puedes cambiar tu propia cuenta.</p>}
        {isClientUser && <p className="field__hint">Este es un usuario cliente; gestiónalo desde su ficha de cliente.</p>}

        <Field label="Rol">
          <Select value={role} onChange={(e) => setRole(e.target.value)} options={ROLE_OPTIONS}
            disabled={isSelf || isClientUser} />
        </Field>

        <label className="row" style={{ cursor: isSelf ? 'not-allowed' : 'pointer' }}>
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} disabled={isSelf} />
          <span>Cuenta activa (puede iniciar sesión)</span>
        </label>

        {error && <p className="form-error">{error}</p>}

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose}>Cerrar</Button>
          <Button onClick={handleSave} disabled={saving || isSelf}>
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

function mapError(err) {
  switch (err?.code) {
    case 'functions/permission-denied':
      return 'No tienes permiso para esta acción.'
    case 'functions/failed-precondition':
      return err.message || 'Acción no permitida.'
    case 'functions/not-found':
      return 'El usuario no pertenece a tu agencia.'
    default:
      return 'No se pudo guardar. ¿Están desplegadas las Cloud Functions?'
  }
}
