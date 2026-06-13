import { setDoc } from 'firebase/firestore'
import { agencySubDoc, withTimestamps } from '../../firebase/db'
import { metricDocId } from './constants'

const COLL = 'metrics'

/**
 * Upsert a client's metrics for a given month (ym = "YYYY-MM") and network.
 * Uses a deterministic id so re-saving the same month overwrites cleanly.
 */
export function saveMetrics(agencyId, { clientId, ym, network, values }, uid) {
  const id = metricDocId(clientId, ym, network)
  return setDoc(
    agencySubDoc(agencyId, COLL, id),
    withTimestamps({ clientId, ym, network, values }, uid, { isNew: true }),
    { merge: true },
  )
}
