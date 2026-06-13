import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from './config'

/** All tenant files live under agencies/{agencyId}/... to mirror Firestore. */
export function agencyPath(agencyId, ...segments) {
  return ref(storage, ['agencies', agencyId, ...segments].join('/'))
}

export async function uploadFile(agencyId, segments, file) {
  const fileRef = agencyPath(agencyId, ...segments)
  await uploadBytes(fileRef, file)
  return getDownloadURL(fileRef)
}

export { storage }
