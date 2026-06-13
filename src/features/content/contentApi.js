import { addDoc, updateDoc, deleteDoc, arrayUnion } from 'firebase/firestore'
import { agencyCollection, agencySubDoc, withTimestamps } from '../../firebase/db'

const COLL = 'content'

const EMPTY_APPROVAL = { state: 'pendiente', history: [], comments: [] }

export async function createContent(agencyId, data, uid) {
  const ref = await addDoc(
    agencyCollection(agencyId, COLL),
    withTimestamps({ files: [], approval: EMPTY_APPROVAL, ...data }, uid, { isNew: true }),
  )
  return ref.id
}

export function updateContent(agencyId, id, data, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps(data, uid))
}

export function setStatus(agencyId, id, status, uid) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), withTimestamps({ status }, uid))
}

export function deleteContent(agencyId, id) {
  return deleteDoc(agencySubDoc(agencyId, COLL, id))
}

/** Append a comment to approval.comments. */
export function addComment(agencyId, id, comment, uid) {
  const entry = { ts: Date.now(), actorUid: uid ?? null, ...comment }
  return updateDoc(agencySubDoc(agencyId, COLL, id), {
    'approval.comments': arrayUnion(entry),
  })
}

/** Append an entry to approval.history (audit trail). */
export function addApprovalEvent(agencyId, id, event, uid) {
  const entry = { ts: Date.now(), actorUid: uid ?? null, ...event }
  return updateDoc(agencySubDoc(agencyId, COLL, id), {
    'approval.history': arrayUnion(entry),
  })
}

/** Push a file descriptor onto files[]. */
export function addFile(agencyId, id, file) {
  return updateDoc(agencySubDoc(agencyId, COLL, id), { files: arrayUnion(file) })
}

/* ---- Client-side approval helpers ---- */

async function clientAction(agencyId, id, { state, status, action, text }, user) {
  const ref = agencySubDoc(agencyId, COLL, id)
  const historyEntry = {
    ts: Date.now(),
    actorUid: user.uid,
    actorRole: 'client',
    action,
    text: text || '',
  }
  const patch = {
    'approval.state': state,
    'approval.history': arrayUnion(historyEntry),
    updatedAt: new Date(),
  }
  if (status) patch.status = status
  await updateDoc(ref, patch)
  if (text) {
    await addComment(agencyId, id, { name: user.displayName || user.email, text }, user.uid)
  }
}

export function clientApprove(agencyId, id, text, user) {
  return clientAction(agencyId, id, {
    state: 'aprobado',
    status: 'aprobado',
    action: 'Aprobó el contenido',
    text,
  }, user)
}

export function clientReject(agencyId, id, text, user) {
  return clientAction(agencyId, id, {
    state: 'rechazado',
    action: 'Rechazó el contenido',
    text,
  }, user)
}

export function clientRequestChanges(agencyId, id, text, user) {
  return clientAction(agencyId, id, {
    state: 'cambios',
    action: 'Solicitó cambios',
    text,
  }, user)
}
