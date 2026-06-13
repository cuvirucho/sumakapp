import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { useCollection } from '../../hooks/useCollection'
import { createTask, updateTask, deleteTask } from '../../features/tasks/tasksApi'
import { can } from '../../rbac/can'
import {
  EMPTY_TASK,
  COLUMN_OPTIONS,
  PRIORITY_OPTIONS,
} from '../../features/tasks/constants'

export default function TaskFormModal({ open, task, onClose }) {
  const { user, role } = useAuth()
  const { agencyId } = useTenant()
  const { docs: users } = useCollection('users')
  const { docs: clients } = useCollection('clients')
  const isEdit = !!task

  const [form, setForm] = useState(() => ({ ...EMPTY_TASK, ...task }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return setError('El título es obligatorio.')
    setError('')
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description,
        column: form.column,
        assigneeUid: form.assigneeUid || null,
        clientId: form.clientId || null,
        dueDate: form.dueDate || null,
        priority: form.priority,
      }
      if (isEdit) await updateTask(agencyId, task.id, payload, user.uid)
      else await createTask(agencyId, payload, user.uid)
      onClose()
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar la tarea.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar la tarea "${task.title}"?`)) return
    await deleteTask(agencyId, task.id)
    onClose()
  }

  const userOptions = users.map((u) => ({ value: u.id, label: u.name || u.email || u.id }))
  const clientOptions = clients.map((c) => ({ value: c.id, label: c.name }))

  return (
    <Modal open={open} title={isEdit ? 'Editar tarea' : 'Nueva tarea'} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Título *" value={form.title} onChange={set('title')} />
        <Field label="Descripción" textarea value={form.description} onChange={set('description')} />
        <div className="form-grid">
          <Field label="Columna">
            <Select value={form.column} onChange={set('column')} options={COLUMN_OPTIONS} />
          </Field>
          <Field label="Prioridad">
            <Select value={form.priority} onChange={set('priority')} options={PRIORITY_OPTIONS} />
          </Field>
        </div>
        <div className="form-grid">
          <Field label="Asignado a">
            <Select value={form.assigneeUid || ''} onChange={set('assigneeUid')} options={userOptions} placeholder="Sin asignar" />
          </Field>
          <Field label="Cliente">
            <Select value={form.clientId || ''} onChange={set('clientId')} options={clientOptions} placeholder="Ninguno" />
          </Field>
        </div>
        <Field label="Fecha límite" type="date" value={form.dueDate || ''} onChange={set('dueDate')} />

        {error && <p className="form-error">{error}</p>}

        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span>
            {isEdit && can(role, 'tasks', 'delete') && (
              <Button type="button" variant="ghost" onClick={handleDelete} title="Eliminar">🗑️</Button>
            )}
          </span>
          <span className="row">
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
          </span>
        </div>
      </form>
    </Modal>
  )
}
