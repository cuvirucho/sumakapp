import { addDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { agencyCollection, agencySubDoc, withTimestamps } from '../../firebase/db'

const COLL = 'tasks'

export async function createTask(agencyId, data, uid) {
  const ref = await addDoc(
    agencyCollection(agencyId, COLL),
    withTimestamps(data, uid, { isNew: true }),
  )
  return ref.id
}

export function updateTask(agencyId, id, data, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps(data, uid))
}

export function moveTask(agencyId, id, column, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps({ column }, uid))
}

export function deleteTask(agencyId, id) {
  return deleteDoc(agencySubDoc(agencyId, COLL, id))
}
