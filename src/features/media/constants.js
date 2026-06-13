/** Shared constants for the Media Library module. */

export const CATEGORIES = [
  { id: 'logos', label: 'Logos', icon: '🎨' },
  { id: 'fotos', label: 'Fotos', icon: '🖼️' },
  { id: 'videos', label: 'Videos', icon: '🎬' },
  { id: 'documentos', label: 'Documentos', icon: '📄' },
  { id: 'manuales', label: 'Manuales', icon: '📘' },
  { id: 'facturas', label: 'Facturas', icon: '🧾' },
]

export const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c.id, label: c.label }))
export const categoryById = (id) => CATEGORIES.find((c) => c.id === id)

export function isImage(type = '') {
  return type.startsWith('image/')
}
