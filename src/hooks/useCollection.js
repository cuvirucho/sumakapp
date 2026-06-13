import { useEffect, useState } from 'react'
import { onSnapshot, query } from 'firebase/firestore'
import { agencyCollection } from '../firebase/db'
import { useTenant } from '../context/TenantContext'

/**
 * Live-subscribes to a tenant-scoped collection.
 * @param {string} name  subcollection under agencies/{agencyId}
 * @param {Array}  constraints  optional Firestore query constraints (where, orderBy...)
 */
export function useCollection(name, constraints = []) {
  const { agencyId } = useTenant()
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!agencyId) {
      setDocs([])
      setLoading(false)
      return
    }
    setLoading(true)
    const q = query(agencyCollection(agencyId, name), ...constraints)
    return onSnapshot(
      q,
      (snap) => {
        setDocs(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agencyId, name])

  return { docs, loading, error }
}
