import { PERMISSIONS } from './permissions'

/**
 * Returns true if `role` may perform `action` on `resource`.
 * @param {string} role     custom-claim role
 * @param {string} resource module key (e.g. 'clients')
 * @param {string} action   'view' | 'create' | 'edit' | 'delete' | 'approve'
 */
export function can(role, resource, action = 'view') {
  if (!role) return false
  const resourcePerms = PERMISSIONS[role]?.[resource]
  return Array.isArray(resourcePerms) && resourcePerms.includes(action)
}

export function isClient(role) {
  return role === 'client'
}
