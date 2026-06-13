/** Shared constants for the Tasks (Trello-style board) module. */

export const COLUMNS = [
  { id: 'pendiente', label: 'Pendiente', color: '#64748b' },
  { id: 'proceso', label: 'En Proceso', color: '#0ea5e9' },
  { id: 'revision', label: 'En Revisión', color: '#8b5cf6' },
  { id: 'aprobado', label: 'Aprobado', color: '#d97706' },
  { id: 'finalizado', label: 'Finalizado', color: '#16a34a' },
]

export const COLUMN_OPTIONS = COLUMNS.map((c) => ({ value: c.id, label: c.label }))
export const columnById = (id) => COLUMNS.find((c) => c.id === id)

export const PRIORITIES = {
  low: { label: 'Baja', badge: undefined },
  medium: { label: 'Media', badge: 'warning' },
  high: { label: 'Alta', badge: 'danger' },
}
export const PRIORITY_OPTIONS = Object.entries(PRIORITIES).map(([value, v]) => ({
  value,
  label: v.label,
}))

export const EMPTY_TASK = {
  title: '',
  description: '',
  column: 'pendiente',
  assigneeUid: '',
  clientId: '',
  dueDate: '',
  priority: 'medium',
}
