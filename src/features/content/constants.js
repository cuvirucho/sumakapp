/** Shared constants for the Content / Calendar module. */

export const STATUSES = [
  { id: 'idea', label: 'Idea', color: '#94a3b8', badge: undefined },
  { id: 'borrador', label: 'Borrador', color: '#64748b', badge: undefined },
  { id: 'diseno', label: 'En Diseño', color: '#0ea5e9', badge: undefined },
  { id: 'revision_interna', label: 'Revisión Interna', color: '#8b5cf6', badge: undefined },
  { id: 'pendiente_cliente', label: 'Pendiente Cliente', color: '#d97706', badge: 'warning' },
  { id: 'aprobado', label: 'Aprobado', color: '#16a34a', badge: 'success' },
  { id: 'programado', label: 'Programado', color: '#4f46e5', badge: undefined },
  { id: 'publicado', label: 'Publicado', color: '#0f766e', badge: 'success' },
]

export const STATUS_OPTIONS = STATUSES.map((s) => ({ value: s.id, label: s.label }))
export const statusById = (id) => STATUSES.find((s) => s.id === id)

export const PLATFORMS = [
  { id: 'instagram', label: 'Instagram', icon: '📸' },
  { id: 'facebook', label: 'Facebook', icon: '👍' },
  { id: 'tiktok', label: 'TikTok', icon: '🎵' },
  { id: 'linkedin', label: 'LinkedIn', icon: '💼' },
  { id: 'youtube', label: 'YouTube', icon: '▶️' },
]
export const PLATFORM_OPTIONS = PLATFORMS.map((p) => ({ value: p.id, label: `${p.icon} ${p.label}` }))
export const platformById = (id) => PLATFORMS.find((p) => p.id === id)

export const APPROVAL_STATES = {
  pendiente: { label: 'Pendiente', badge: 'warning' },
  aprobado: { label: 'Aprobado', badge: 'success' },
  rechazado: { label: 'Rechazado', badge: 'danger' },
  cambios: { label: 'Cambios solicitados', badge: 'warning' },
}

export const EMPTY_CONTENT = {
  title: '',
  description: '',
  copy: '',
  platform: 'instagram',
  date: '',
  time: '12:00',
  clientId: '',
  ownerUid: '',
  status: 'idea',
}
