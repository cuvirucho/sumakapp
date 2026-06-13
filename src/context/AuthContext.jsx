import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { watchAuth, getClaims, login, logout } from '../firebase/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [claims, setClaims] = useState({ agencyId: null, role: null, clientId: null })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return watchAuth(async (fbUser) => {
      if (fbUser) {
        const c = await getClaims(fbUser)
        setUser(fbUser)
        setClaims(c)
      } else {
        setUser(null)
        setClaims({ agencyId: null, role: null, clientId: null })
      }
      setLoading(false)
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      role: claims.role,
      agencyId: claims.agencyId,
      clientId: claims.clientId,
      isAuthenticated: !!user,
      loading,
      login,
      logout,
    }),
    [user, claims, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
