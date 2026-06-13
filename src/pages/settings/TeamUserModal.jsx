import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { createTeamUser } from '../../firebase/functions'
import { ROLE_LABELS } from '../../rbac/permissions'

// Staff roles only (client users are created from the client form).
const ROLE_OPTIONS = Object.entries(ROLE_LABELS)
  .filter(([id]) => id !== 'client')
  .map(([value, label]) => ({ value, label }))

export default function TeamUserModal({ open, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'designer' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.email || form.password.length < 6) {
      return setError('Correo y contraseña (mín. 6) son obligatorios.')
    }
    setError('')
    setSaving(true)
    try {
      await createTeamUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      })
      onClose()
    } catch (err) {
      setError(mapError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} title="Nuevo usuario del equipo" onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Nombre" value={form.name} onChange={set('name')} placeholder="Nombre completo" />
        <Field label="Correo *" type="email" value={form.email} onChange={set('email')} autoComplete="off" />
        <Field label="Contraseña *" type="password" value={form.password} onChange={set('password')}
          minLength={6} autoComplete="new-password" placeholder="Mínimo 6 caracteres" />
        <Field label="Rol">
          <Select value={form.role} onChange={set('role')} options={ROLE_OPTIONS} />
        </Field>

        {error && <p className="form-error">{error}</p>}

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Creando…' : 'Crear usuario'}</Button>
        </div>
      </form>
    </Modal>
  )
}

function mapError(err) {
  switch (err?.code) {
    case 'functions/already-exists':
      return 'Ya existe una cuenta con ese correo.'
    case 'functions/invalid-argument':
      return err.message || 'Revisa los datos del formulario.'
    case 'functions/permission-denied':
      return 'No tienes permiso para crear usuarios.'
    case 'functions/internal':
    case 'functions/not-found':
      return err.message || 'No se pudo crear el usuario.'
    default:
      return 'No se pudo crear el usuario. ¿Están desplegadas las Cloud Functions?'
  }
}
