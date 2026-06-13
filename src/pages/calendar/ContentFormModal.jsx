import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { useCollection } from '../../hooks/useCollection'
import { uploadFile } from '../../firebase/storage'
import { createContent, updateContent } from '../../features/content/contentApi'
import {
  EMPTY_CONTENT,
  PLATFORM_OPTIONS,
  STATUS_OPTIONS,
} from '../../features/content/constants'

/** Create or edit a content/publication item. */
export default function ContentFormModal({ open, content, defaultDate, onClose, onSaved }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const { docs: clients } = useCollection('clients')
  const { docs: users } = useCollection('users')
  const isEdit = !!content

  const [form, setForm] = useState(() => ({
    ...EMPTY_CONTENT,
    ...(defaultDate ? { date: defaultDate } : {}),
    ...content,
  }))
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return setError('El título es obligatorio.')
    if (!form.date) return setError('La fecha es obligatoria.')
    setError('')
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description,
        copy: form.copy,
        platform: form.platform,
        date: form.date,
        time: form.time,
        clientId: form.clientId || null,
        ownerUid: form.ownerUid || null,
        status: form.status,
      }
      let id = content?.id
      if (isEdit) await updateContent(agencyId, id, payload, user.uid)
      else id = await createContent(agencyId, payload, user.uid)

      if (file) {
        const url = await uploadFile(agencyId, ['content', id, `${Date.now()}_${file.name}`], file)
        const files = [...(content?.files || []), { name: file.name, url, type: file.type }]
        await updateContent(agencyId, id, { ...payload, files }, user.uid)
      }

      onSaved?.(id)
      onClose()
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar la publicación.')
    } finally {
      setSaving(false)
    }
  }

  const clientOptions = clients.map((c) => ({ value: c.id, label: c.name }))
  const userOptions = users.map((u) => ({ value: u.id, label: u.name || u.email || u.id }))

  return (
    <Modal open={open} title={isEdit ? 'Editar publicación' : 'Nueva publicación'} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Título *" value={form.title} onChange={set('title')} />
        <div className="form-grid">
          <Field label="Cliente">
            <Select value={form.clientId || ''} onChange={set('clientId')} options={clientOptions} placeholder="Sin asignar" />
          </Field>
          <Field label="Plataforma">
            <Select value={form.platform} onChange={set('platform')} options={PLATFORM_OPTIONS} />
          </Field>
        </div>
        <div className="form-grid">
          <Field label="Fecha *" type="date" value={form.date || ''} onChange={set('date')} />
          <Field label="Hora" type="time" value={form.time || ''} onChange={set('time')} />
        </div>
        <div className="form-grid">
          <Field label="Responsable">
            <Select value={form.ownerUid || ''} onChange={set('ownerUid')} options={userOptions} placeholder="Sin asignar" />
          </Field>
          <Field label="Estado">
            <Select value={form.status} onChange={set('status')} options={STATUS_OPTIONS} />
          </Field>
        </div>
        <Field label="Copy" textarea value={form.copy} onChange={set('copy')} placeholder="Texto de la publicación…" />
        <Field label="Descripción / notas" textarea value={form.description} onChange={set('description')} />
        <Field label="Adjuntar archivo" type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />

        {error && <p className="form-error">{error}</p>}

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
        </div>
      </form>
    </Modal>
  )
}
