import { useMemo, useState } from 'react'
import { useCollection } from './useCollection'
import { deriveAlerts } from '../features/notifications/alerts'

/** Live-derived alerts for staff (topbar bell + notifications page). */
export function useAlerts() {
  const { docs: clients } = useCollection('clients')
  const { docs: payments } = useCollection('payments')
  const { docs: content } = useCollection('content')
  const [now] = useState(() => Date.now())

  return useMemo(
    () => deriveAlerts({ clients, payments, content, now }),
    [clients, payments, content, now],
  )
}
