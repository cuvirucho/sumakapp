import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { onSnapshot } from 'firebase/firestore'
import { agencyDoc } from '../firebase/db'
import { useAuth } from './AuthContext'

const TenantContext = createContext(null)

/**
 * Exposes the current agency (tenant) document, derived from the agencyId
 * custom claim. Everything tenant-scoped reads agencyId from here.
 */
export function TenantProvider({ children }) {
  const { agencyId } = useAuth()
  const [agency, setAgency] = useState(null)
  const [loading, setLoading] = useState(!!agencyId)

  useEffect(() => {
    if (!agencyId) {
      setAgency(null)
      setLoading(false)
      return
    }
    setLoading(true)
    return onSnapshot(agencyDoc(agencyId), (snap) => {
      setAgency(snap.exists() ? { id: snap.id, ...snap.data() } : null)
      setLoading(false)
    })
  }, [agencyId])

  const value = useMemo(() => ({ agencyId, agency, loading }), [agencyId, agency, loading])

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
}

export function useTenant() {
  const ctx = useContext(TenantContext)
  if (!ctx) throw new Error('useTenant must be used within a TenantProvider')
  return ctx
}
