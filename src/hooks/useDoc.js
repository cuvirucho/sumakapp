import { useEffect, useState } from 'react'
import { onSnapshot } from 'firebase/firestore'
import { agencySubDoc } from '../firebase/db'
import { useTenant } from '../context/TenantContext'

/** Live-subscribes to a single tenant-scoped document. */
export function useDoc(name, id) {
  const { agencyId } = useTenant()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!agencyId || !id) {
      setData(null)
      setLoading(false)
      return
    }
    setLoading(true)
    return onSnapshot(agencySubDoc(agencyId, name, id), (snap) => {
      setData(snap.exists() ? { id: snap.id, ...snap.data() } : null)
      setLoading(false)
    })
  }, [agencyId, name, id])

  return { data, loading }
}
