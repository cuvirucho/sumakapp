/** Shared constants for the Finance module. */

export const PAYMENT_STATUS = {
  pagado: { label: 'Pagado', badge: 'success' },
  pendiente: { label: 'Pendiente', badge: 'warning' },
  vencido: { label: 'Vencido', badge: 'danger' },
}

export const PAYMENT_STATUS_OPTIONS = Object.entries(PAYMENT_STATUS).map(([value, v]) => ({
  value,
  label: v.label,
}))

export const EMPTY_PAYMENT = {
  clientId: '',
  concept: '',
  amount: '',
  date: '',
  status: 'pendiente',
}

export function money(n, currency) {
  const amount = Number(n || 0)
  if (currency) {
    return amount.toLocaleString('es-MX', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    })
  }
  return `$${amount.toLocaleString('es-MX', { maximumFractionDigits: 0 })}`
}
