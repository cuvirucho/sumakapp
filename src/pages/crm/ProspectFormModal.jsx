import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { createProspect, updateProspect } from '../../features/prospects/prospectsApi'
import { EMPTY_PROSPECT, STAGE_OPTIONS } from '../../features/prospects/constants'

/** Create or edit a prospect. `prospect` null = create. `users` feeds owner select. */
export default function ProspectFormModal({ open, prospect, users = [], onClose, onSaved }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const isEdit = !!prospect

  const [form, setForm] = useState(() => ({ ...EMPTY_PROSPECT, ...prospect }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('El nombre es obligatorio.')
      return
    }
    setError('')
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        company: form.company.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        service: form.service.trim(),
        budget: form.budget === '' ? null : Number(form.budget),
        notes: form.notes,
        stage: form.stage,
        ownerUid: form.ownerUid || null,
      }
      let id = prospect?.id
      if (isEdit) await updateProspect(agencyId, id, payload, user.uid)
      else id = await createProspect(agencyId, payload, user.uid)
      onSaved?.(id)
      onClose()
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar el prospecto.')
    } finally {
      setSaving(false)
    }
  }

  const userOptions = users.map((u) => ({ value: u.id, label: u.name || u.email || u.id }))

  return (
    <Modal open={open} title={isEdit ? 'Editar prospecto' : 'Nuevo prospecto'} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Nombre *" value={form.name} onChange={set('name')} placeholder="Nombre del contacto" />
        <Field label="Empresa" value={form.company} onChange={set('company')} />
        <div className="form-grid">
          <Field label="Teléfono" value={form.phone} onChange={set('phone')} />
          <Field label="Correo" type="email" value={form.email} onChange={set('email')} />
        </div>
        <div className="form-grid">
          <Field label="Servicio de interés" value={form.service} onChange={set('service')} />
          <Field label="Presupuesto estimado" type="number" min="0" value={form.budget ?? ''} onChange={set('budget')} placeholder="0" />
        </div>
        <div className="form-grid">
          <Field label="Etapa">
            <Select value={form.stage} onChange={set('stage')} options={STAGE_OPTIONS} />
          </Field>
          <Field label="Responsable">
            <Select value={form.ownerUid || ''} onChange={set('ownerUid')} options={userOptions} placeholder="Sin asignar" />
          </Field>
        </div>
        <Field label="Notas" textarea value={form.notes} onChange={set('notes')} />

        {error && <p className="form-error">{error}</p>}

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
        </div>
      </form>
    </Modal>
  )
}
