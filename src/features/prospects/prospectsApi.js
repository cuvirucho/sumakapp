import { addDoc, updateDoc, deleteDoc, arrayUnion } from 'firebase/firestore'
import { agencyCollection, agencySubDoc, withTimestamps } from '../../firebase/db'
import { createClient } from '../clients/clientsApi'

const COLL = 'prospects'

export async function createProspect(agencyId, data, uid) {
  const ref = await addDoc(
    agencyCollection(agencyId, COLL),
    withTimestamps({ activities: [], archived: false, ...data }, uid, { isNew: true }),
  )
  return ref.id
}

export function updateProspect(agencyId, id, data, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps(data, uid))
}

export function moveProspect(agencyId, id, stage, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps({ stage }, uid))
}

/** Append an activity entry to the prospect's history. */
export function addActivity(agencyId, id, activity, uid) {
  const entry = { ts: Date.now(), actorUid: uid ?? null, ...activity }
  return updateDoc(agencySubDoc(agencyId, COLL, id), { activities: arrayUnion(entry) })
}

export function deleteProspect(agencyId, id) {
  return deleteDoc(agencySubDoc(agencyId, COLL, id))
}

/**
 * Convert a won prospect into a client: creates the client (reusing clientsApi)
 * with the mapped contact fields, then archives the prospect with a back-link.
 * Returns the new client id.
 */
export async function convertToClient(agencyId, prospect, uid) {
  const clientId = await createClient(
    agencyId,
    {
      name: prospect.name,
      company: prospect.company || '',
      email: prospect.email || '',
      phone: prospect.phone || '',
      status: 'pending',
      ownerUid: prospect.ownerUid || null,
      plan: { tier: 'basico' },
    },
    uid,
  )
  await updateProspect(
    agencyId,
    prospect.id,
    { archived: true, convertedClientId: clientId, stage: 'ganado' },
    uid,
  )
  return clientId
}
