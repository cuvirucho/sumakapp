import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isClient } from './can'
import Spinner from '../components/ui/Spinner'

/**
 * Guards authenticated areas. Redirects unauthenticated users to /login.
 * If `clientArea` is false, client-role users are sent to their /portal.
 */
export default function ProtectedRoute({ clientArea = false }) {
  const { isAuthenticated, role, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner full />

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!clientArea && isClient(role)) {
    return <Navigate to="/portal" replace />
  }

  if (clientArea && !isClient(role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
