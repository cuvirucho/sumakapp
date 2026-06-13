import { addDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { agencyCollection, agencySubDoc, withTimestamps } from '../../firebase/db'

const COLL = 'payments'

export async function createPayment(agencyId, data, uid) {
  const ref = await addDoc(
    agencyCollection(agencyId, COLL),
    withTimestamps(data, uid, { isNew: true }),
  )
  return ref.id
}

export function updatePayment(agencyId, id, data, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps(data, uid))
}

export function deletePayment(agencyId, id) {
  return deleteDoc(agencySubDoc(agencyId, COLL, id))
}
