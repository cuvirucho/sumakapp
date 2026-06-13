import {
  collection,
  doc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './config'

/**
 * Helpers that anchor every read/write under the current tenant
 * (agencies/{agencyId}/...), keeping multi-tenant paths in one place.
 */
export function agencyDoc(agencyId) {
  return doc(db, 'agencies', agencyId)
}

export function agencyCollection(agencyId, name) {
  return collection(db, 'agencies', agencyId, name)
}

export function agencySubDoc(agencyId, name, id) {
  return doc(db, 'agencies', agencyId, name, id)
}

/** Standard audit fields appended to every write. */
export function withTimestamps(data, uid, { isNew = false } = {}) {
  const base = { ...data, updatedAt: serverTimestamp() }
  if (isNew) {
    base.createdAt = serverTimestamp()
    base.createdBy = uid ?? null
  }
  return base
}

export { db }
