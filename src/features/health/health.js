/**
 * Client health score. Combines several signals into a 0-100 score and a
 * traffic-light level. Pure function so it can run anywhere (list, profile, dashboard).
 *
 * Factors (weighted):
 *  - Plan compliance: how much of the contracted quota is being used.
 *  - Payments: overdue payments hurt; all paid helps.
 *  - Satisfaction: the 1-5 satisfaction score.
 *  - Renewal: an imminent/overdue renewal is a risk.
 */
export function computeHealth(client, payments = []) {
  const factors = []
  let score = 0
  let weightSum = 0

  const add = (label, value, weight) => {
    factors.push({ label, value: Math.round(value) })
    score += value * weight
    weightSum += weight
  }

  // Plan compliance (target ~ using 70-100% of quota is healthy).
  const quotas = client?.plan?.quotas || {}
  const used = client?.plan?.used || {}
  const quotaKeys = Object.keys(quotas).filter((k) => quotas[k] > 0)
  if (quotaKeys.length) {
    const ratios = quotaKeys.map((k) => Math.min(1, (used[k] || 0) / quotas[k]))
    const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length
    add('Cumplimiento del plan', avg * 100, 0.3)
  }

  // Payments.
  const overdue = payments.filter((p) => p.status === 'vencido').length
  const pending = payments.filter((p) => p.status === 'pendiente').length
  const payValue = overdue > 0 ? 20 : pending > 0 ? 65 : 100
  add('Pagos al día', payValue, 0.3)

  // Satisfaction (1-5 → 0-100).
  if (client?.satisfaction != null) {
    add('Satisfacción', (Number(client.satisfaction) / 5) * 100, 0.25)
  }

  // Renewal proximity.
  if (client?.renewalDate) {
    const days = (new Date(client.renewalDate) - Date.now()) / 86400000
    const renewVal = days < 0 ? 30 : days < 15 ? 60 : 100
    add('Renovación', renewVal, 0.15)
  }

  const final = weightSum ? Math.round(score / weightSum) : 50
  return { score: final, level: levelOf(final), factors }
}

export function levelOf(score) {
  if (score >= 75) return 'excelente'
  if (score >= 50) return 'atencion'
  return 'riesgo'
}

export const HEALTH_META = {
  excelente: { label: 'Excelente', icon: '🟢', badge: 'success' },
  atencion: { label: 'Atención', icon: '🟡', badge: 'warning' },
  riesgo: { label: 'Riesgo', icon: '🔴', badge: 'danger' },
}
