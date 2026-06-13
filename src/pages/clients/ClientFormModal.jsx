import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { uploadFile } from '../../firebase/storage'
import { createClientUser } from '../../firebase/functions'
import { createClient, updateClient } from '../../features/clients/clientsApi'
import {
  EMPTY_CLIENT,
  STATUS_OPTIONS,
  PLAN_OPTIONS,
} from '../../features/clients/constants'

/**
 * Create or edit the core fields of a client. `client` null = create mode.
 * `users` feeds the responsible-person selector. Calls onSaved(id) on success.
 */
export default function ClientFormModal({ open, client, users = [], onClose, onSaved }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const isEdit = !!client

  const [form, setForm] = useState(() => ({ ...EMPTY_CLIENT, ...client }))
  const [logo, setLogo] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  // Portal access (create a client login). Hidden once the client already has one.
  const hasPortal = !!client?.portalUid
  const [portalAccess, setPortalAccess] = useState(false)
  const [portalPassword, setPortalPassword] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setTier = (e) =>
    setForm((f) => ({ ...f, plan: { ...f.plan, tier: e.target.value } }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('El nombre es obligatorio.')
      return
    }
    if (portalAccess) {
      if (!form.email.trim()) {
        setError('Para crear el acceso al portal, el cliente necesita un correo.')
        return
      }
      if (portalPassword.length < 6) {
        setError('La contraseña del portal debe tener al menos 6 caracteres.')
        return
      }
    }
    setError('')
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        company: form.company.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        status: form.status,
        ownerUid: form.ownerUid || null,
        startDate: form.startDate || null,
        renewalDate: form.renewalDate || null,
        monthlyValue: form.monthlyValue === '' ? null : Number(form.monthlyValue),
        address: form.address.trim(),
        satisfaction: form.satisfaction === '' ? null : Number(form.satisfaction),
        plan: { ...(client?.plan || {}), tier: form.plan.tier },
      }

      let id = client?.id
      if (isEdit) {
        await updateClient(agencyId, id, payload, user.uid)
      } else {
        id = await createClient(agencyId, payload, user.uid)
      }

      if (logo) {
        const logoUrl = await uploadFile(
          agencyId,
          ['clients', id, `logo_${Date.now()}`],
          logo,
        )
        await updateClient(agencyId, id, { ...payload, logoUrl }, user.uid)
      }

      if (portalAccess && !hasPortal) {
        try {
          await createClientUser({ clientId: id, email: form.email.trim(), password: portalPassword })
        } catch (err) {
          console.error(err)
          setError(
            err?.code === 'functions/already-exists'
              ? 'El cliente se guardó, pero ya existe una cuenta con ese correo.'
              : 'El cliente se guardó, pero no se pudo crear el acceso al portal. ¿Están desplegadas las Functions?',
          )
          setSaving(false)
          return
        }
      }

      onSaved?.(id)
      onClose()
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar el cliente.')
    } finally {
      setSaving(false)
    }
  }

  const userOptions = users.map((u) => ({
    value: u.id,
    label: u.name || u.email || u.id,
  }))

  return (
    <Modal open={open} title={isEdit ? 'Editar cliente' : 'Nuevo cliente'} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Nombre *" value={form.name} onChange={set('name')} placeholder="Nombre del cliente" />
        <Field label="Empresa" value={form.company} onChange={set('company')} placeholder="Empresa" />
        <div className="form-grid">
          <Field label="Correo" type="email" value={form.email} onChange={set('email')} />
          <Field label="Teléfono" value={form.phone} onChange={set('phone')} />
        </div>
        <div className="form-grid">
          <Field label="Estado">
            <Select value={form.status} onChange={set('status')} options={STATUS_OPTIONS} />
          </Field>
          <Field label="Plan">
            <Select value={form.plan.tier} onChange={setTier} options={PLAN_OPTIONS} />
          </Field>
        </div>
        <div className="form-grid">
          <Field label="Responsable">
            <Select
              value={form.ownerUid || ''}
              onChange={set('ownerUid')}
              options={userOptions}
              placeholder="Sin asignar"
            />
          </Field>
          <Field
            label="Valor mensual"
            type="number"
            min="0"
            value={form.monthlyValue ?? ''}
            onChange={set('monthlyValue')}
            placeholder="0"
          />
        </div>
        <div className="form-grid">
          <Field label="Fecha de inicio" type="date" value={form.startDate || ''} onChange={set('startDate')} />
          <Field label="Renovación" type="date" value={form.renewalDate || ''} onChange={set('renewalDate')} />
        </div>
        <Field label="Dirección" value={form.address} onChange={set('address')} placeholder="Dirección" />
        <Field
          label="Satisfacción (1-5)"
          type="number"
          min="1"
          max="5"
          value={form.satisfaction ?? ''}
          onChange={set('satisfaction')}
        />
        <Field label="Logo" type="file" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} />

        {hasPortal ? (
          <p className="field__hint">✓ Este cliente ya tiene acceso al portal ({client.email}).</p>
        ) : (
          <div className="card" style={{ padding: 'var(--sp-3)' }}>
            <label className="row" style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={portalAccess} onChange={(e) => setPortalAccess(e.target.checked)} />
              <span>Crear acceso al portal (el cliente podrá iniciar sesión)</span>
            </label>
            {portalAccess && (
              <div style={{ marginTop: 'var(--sp-3)' }}>
                <Field
                  label="Contraseña del portal *"
                  type="password"
                  value={portalPassword}
                  onChange={(e) => setPortalPassword(e.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                  hint="El usuario será el correo del cliente."
                />
              </div>
            )}
          </div>
        )}

        {error && <p className="form-error">{error}</p>}

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
