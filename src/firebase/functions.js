import { httpsCallable } from 'firebase/functions'
import { functions } from './config'

/** Assign agencyId/role/clientId custom claims to a user (admin only). */
export const setUserRole = httpsCallable(functions, 'setUserRole')

/** Bootstrap a new agency + its first super_admin (gated by a setup key). */
export const createAgencyAccount = httpsCallable(functions, 'createAgencyAccount')

/** Create a staff team user (super_admin/admin only). */
export const createTeamUser = httpsCallable(functions, 'createTeamUser')

/** Enable/disable a team member's account (super_admin/admin only). */
export const setUserActive = httpsCallable(functions, 'setUserActive')

/** Create a client portal user bound to a client (super_admin/admin/sales). */
export const createClientUser = httpsCallable(functions, 'createClientUser')

/** Generate AI content (ideas, copies, calendars) via Claude on the server. */
export const aiGenerate = httpsCallable(functions, 'aiGenerate')

export { functions }
