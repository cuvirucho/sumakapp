/**
 * RBAC matrix — single source of truth for the UI. Firestore security rules
 * mirror this logic server-side (the real enforcement point).
 *
 * Actions: 'view' | 'create' | 'edit' | 'delete' | 'approve'
 * Resources map to app modules. '*' means all actions on that resource.
 */
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  DESIGNER: 'designer',
  COMMUNITY_MANAGER: 'community_manager',
  VIDEO_EDITOR: 'video_editor',
  PHOTOGRAPHER: 'photographer',
  SALES: 'sales',
  CLIENT: 'client',
}

export const ROLE_LABELS = {
  super_admin: 'Super Administrador',
  admin: 'Administrador',
  designer: 'Diseñador',
  community_manager: 'Community Manager',
  video_editor: 'Editor de Video',
  photographer: 'Fotógrafo',
  sales: 'Ventas',
  client: 'Cliente',
}

const ALL = ['view', 'create', 'edit', 'delete', 'approve']

export const PERMISSIONS = {
  super_admin: {
    dashboard: ALL, crm: ALL, clients: ALL, calendar: ALL, tasks: ALL,
    media: ALL, metrics: ALL, finance: ALL, reports: ALL, settings: ALL, ai: ALL,
  },
  admin: {
    dashboard: ['view'], crm: ALL, clients: ALL, calendar: ALL, tasks: ALL,
    media: ALL, metrics: ['view'], finance: ALL, reports: ALL,
    settings: ['view', 'edit'], ai: ALL,
  },
  designer: {
    dashboard: ['view'], clients: ['view'], calendar: ['view', 'edit'],
    tasks: ['view', 'edit'], media: ['view', 'create', 'edit'], ai: ['view'],
  },
  community_manager: {
    dashboard: ['view'], clients: ['view'], calendar: ALL,
    tasks: ['view', 'edit'], media: ['view', 'create'], metrics: ['view', 'edit'],
    ai: ALL,
  },
  video_editor: {
    dashboard: ['view'], clients: ['view'], calendar: ['view', 'edit'],
    tasks: ['view', 'edit'], media: ['view', 'create', 'edit'],
  },
  photographer: {
    dashboard: ['view'], clients: ['view'], tasks: ['view', 'edit'],
    media: ['view', 'create', 'edit'],
  },
  sales: {
    dashboard: ['view'], crm: ALL, clients: ['view', 'create'], finance: ['view'],
  },
  client: {
    // Client portal is a separate shell; access is scoped to their own clientId.
    portal: ['view', 'approve'],
  },
}
