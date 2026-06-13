import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { can } from './can'

/**
 * Route-level permission gate. Used as a layout route:
 *   <Route element={<RoleGate resource="finance" />}> ... </Route>
 * Redirects to the dashboard when the role lacks the required permission.
 */
export default function RoleGate({ resource, action = 'view', children }) {
  const { role } = useAuth()

  if (!can(role, resource, action)) {
    return <Navigate to="/" replace />
  }

  return children ?? <Outlet />
}
