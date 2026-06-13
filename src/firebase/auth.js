import {
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { auth } from './config'

export function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password)
}

export function logout() {
  return fbSignOut(auth)
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback)
}

/**
 * Reads the custom claims (agencyId, role, clientId) attached to the user's
 * ID token. Claims are set server-side by the `setUserRole` Cloud Function.
 */
export async function getClaims(user, forceRefresh = false) {
  if (!user) return {}
  const { claims } = await user.getIdTokenResult(forceRefresh)
  return {
    agencyId: claims.agencyId ?? null,
    role: claims.role ?? null,
    clientId: claims.clientId ?? null,
  }
}
