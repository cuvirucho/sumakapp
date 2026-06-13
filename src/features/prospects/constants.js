/** Shared constants for the CRM (prospects) module. */

export const STAGES = [
  { id: 'nuevo', label: 'Nuevo Lead', color: '#6366f1' },
  { id: 'contactado', label: 'Contactado', color: '#0ea5e9' },
  { id: 'reunion', label: 'Reunión Agendada', color: '#8b5cf6' },
  { id: 'cotizacion', label: 'Cotización Enviada', color: '#d97706' },
  { id: 'negociacion', label: 'Negociación', color: '#db2777' },
  { id: 'ganado', label: 'Ganado', color: '#16a34a' },
  { id: 'perdido', label: 'Perdido', color: '#dc2626' },
]

export const STAGE_OPTIONS = STAGES.map((s) => ({ value: s.id, label: s.label }))

export const stageById = (id) => STAGES.find((s) => s.id === id)

export const EMPTY_PROSPECT = {
  name: '',
  company: '',
  phone: '',
  email: '',
  service: '',
  budget: '',
  notes: '',
  stage: 'nuevo',
  ownerUid: '',
}
