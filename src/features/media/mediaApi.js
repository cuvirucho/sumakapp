import { addDoc, deleteDoc, updateDoc } from 'firebase/firestore'
import { agencyCollection, agencySubDoc, withTimestamps } from '../../firebase/db'
import { uploadFile } from '../../firebase/storage'

const COLL = 'media'

/** Upload a file to Storage and register it in the media collection. */
export async function uploadMedia(agencyId, { file, category, tags, clientId }, uid) {
  const url = await uploadFile(agencyId, ['media', category, `${Date.now()}_${file.name}`], file)
  const ref = await addDoc(
    agencyCollection(agencyId, COLL),
    withTimestamps(
      {
        name: file.name,
        url,
        type: file.type,
        size: file.size,
        category,
        tags: tags || [],
        clientId: clientId || null,
      },
      uid,
      { isNew: true },
    ),
  )
  return ref.id
}

export function updateMedia(agencyId, id, data, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps(data, uid))
}

export function deleteMedia(agencyId, id) {
  return deleteDoc(agencySubDoc(agencyId, COLL, id))
}
