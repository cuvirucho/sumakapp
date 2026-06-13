import { useEffect } from 'react'
import { useTenant } from './TenantContext'

/**
 * Applies the current agency's brand color live by overriding the --brand-*
 * CSS variables on :root. Mounting it inside TenantProvider keeps the whole UI
 * (buttons, links, accents) in sync with each tenant's chosen color. Renders
 * nothing; cleans up so a logout falls back to the defaults in tokens.css.
 */
export default function BrandTheme() {
  const { agency } = useTenant()
  const primary = agency?.colors?.primary

  useEffect(() => {
    const root = document.documentElement
    if (!primary || !/^#[0-9a-fA-F]{6}$/.test(primary)) return

    root.style.setProperty('--brand-500', primary)
    root.style.setProperty('--brand-600', shade(primary, -0.12))
    root.style.setProperty('--brand-700', shade(primary, -0.24))

    return () => {
      root.style.removeProperty('--brand-500')
      root.style.removeProperty('--brand-600')
      root.style.removeProperty('--brand-700')
    }
  }, [primary])

  return null
}

/** Darkens (amount < 0) or lightens a #RRGGBB color by the given fraction. */
function shade(hex, amount) {
  const num = parseInt(hex.slice(1), 16)
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)))
  const r = clamp(((num >> 16) & 0xff) * (1 + amount))
  const g = clamp(((num >> 8) & 0xff) * (1 + amount))
  const b = clamp((num & 0xff) * (1 + amount))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}
