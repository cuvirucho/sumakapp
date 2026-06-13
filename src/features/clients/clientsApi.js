import { addDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { agencyCollection, agencySubDoc, withTimestamps } from '../../firebase/db'

const COLL = 'clients'

/** Create a client under the current tenant. Returns the new doc id. */
export async function createClient(agencyId, data, uid) {
  const ref = await addDoc(
    agencyCollection(agencyId, COLL),
    withTimestamps(data, uid, { isNew: true }),
  )
  return ref.id
}

/** Replace the editable fields of an existing client. */
export function updateClient(agencyId, id, data, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps(data, uid))
}

/**
 * Merge-update a single section of the client (info, socials, brand, plan).
 * `partial` is shallow-merged; nested objects should be passed whole.
 */
export function updateClientSection(agencyId, id, partial, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps(partial, uid))
}

export function deleteClient(agencyId, id) {
  return deleteDoc(agencySubDoc(agencyId, COLL, id))
}
