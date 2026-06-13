/** Shared constants for the Clients module. */

export const STATUS = {
  active: { label: 'Activo', badge: 'success' },
  suspended: { label: 'Suspendido', badge: 'danger' },
  pending: { label: 'Pendiente', badge: 'warning' },
}

export const STATUS_OPTIONS = Object.entries(STATUS).map(([value, v]) => ({
  value,
  label: v.label,
}))

export const PLAN_TIERS = {
  basico: 'Básico',
  estandar: 'Estándar',
  premium: 'Premium',
  enterprise: 'Enterprise',
}

export const PLAN_OPTIONS = Object.entries(PLAN_TIERS).map(([value, label]) => ({
  value,
  label,
}))

/** Quota fields shown in the Plan tab, in display order. */
export const QUOTA_FIELDS = [
  { key: 'posts', label: 'Publicaciones' },
  { key: 'stories', label: 'Historias' },
  { key: 'reels', label: 'Reels' },
  { key: 'design', label: 'Diseño gráfico' },
  { key: 'messaging', label: 'Gestión de mensajes' },
  { key: 'photo', label: 'Fotografía' },
  { key: 'video', label: 'Video' },
  { key: 'ads', label: 'Publicidad' },
]

export const SOCIAL_FIELDS = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'website', label: 'Sitio web' },
]

/** Empty client used to seed the create form. */
export const EMPTY_CLIENT = {
  name: '',
  company: '',
  email: '',
  phone: '',
  status: 'pending',
  monthlyValue: '',
  ownerUid: '',
  startDate: '',
  renewalDate: '',
  address: '',
  satisfaction: '',
  plan: { tier: 'basico' },
}
