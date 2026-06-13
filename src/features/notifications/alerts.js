/**
 * Derives live alerts from agency data. Pure function — no backend triggers
 * needed; the topbar bell and the notifications page both consume this.
 *
 * Each alert: { id, type, severity, text, to } where `to` is a route link.
 */
export function deriveAlerts({ clients = [], payments = [], content = [], now = Date.now() }) {
  const alerts = []
  const clientName = Object.fromEntries(clients.map((c) => [c.id, c.name]))
  const today = new Date(now).toISOString().slice(0, 10)

  // Overdue / pending payments
  for (const p of payments) {
    if (p.status === 'vencido') {
      alerts.push({
        id: `pay-${p.id}`,
        type: 'payment',
        severity: 'danger',
        text: `Pago vencido de ${clientName[p.clientId] || 'cliente'} ($${p.amount || 0}).`,
        to: '/finance',
      })
    }
  }

  // Contracts renewing within 30 days
  for (const c of clients) {
    if (!c.renewalDate) continue
    const days = (new Date(c.renewalDate) - now) / 86400000
    if (days >= 0 && days <= 30) {
      alerts.push({
        id: `renew-${c.id}`,
        type: 'renewal',
        severity: 'warning',
        text: `El contrato de ${c.name} vence en ${Math.round(days)} día(s).`,
        to: `/clients/${c.id}`,
      })
    }
  }

  // Content awaiting client approval
  for (const item of content) {
    if (item.status === 'pendiente_cliente') {
      alerts.push({
        id: `appr-${item.id}`,
        type: 'approval',
        severity: 'info',
        text: `"${item.title}" espera aprobación del cliente.`,
        to: '/calendar',
      })
    }
    // Overdue scheduled posts
    if (item.date && item.date < today && !['publicado', 'aprobado', 'programado'].includes(item.status)) {
      alerts.push({
        id: `late-${item.id}`,
        type: 'late',
        severity: 'warning',
        text: `Publicación atrasada: "${item.title}" (${item.date}).`,
        to: '/calendar',
      })
    }
  }

  // Plan quota exceeded
  for (const c of clients) {
    const quotas = c.plan?.quotas || {}
    const used = c.plan?.used || {}
    for (const k of Object.keys(quotas)) {
      if (quotas[k] > 0 && (used[k] || 0) > quotas[k]) {
        alerts.push({
          id: `quota-${c.id}-${k}`,
          type: 'quota',
          severity: 'warning',
          text: `${c.name} excedió su cuota de ${k} (${used[k]}/${quotas[k]}).`,
          to: `/clients/${c.id}`,
        })
        break
      }
    }
  }

  const order = { danger: 0, warning: 1, info: 2 }
  return alerts.sort((a, b) => order[a.severity] - order[b.severity])
}

export const SEVERITY_ICON = { danger: '🔴', warning: '🟡', info: '🔵' }
