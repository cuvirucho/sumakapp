import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import '../../layout/layout.css'

/**
 * Separate shell for the `client` role. No agency-wide navigation:
 * a client only ever sees their own data (scoped by the clientId claim).
 */
export default function ClientPortal() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const name = user?.displayName || user?.email || 'Cliente'

  return (
    <div className="main">
      <header className="topbar">
        <div className="topbar__left">
          <strong>PixleMaster · Portal del cliente</strong>
        </div>
        <div className="topbar__right">
          <Button variant="ghost" icon onClick={toggleTheme} title="Cambiar tema">
            {theme === 'dark' ? '☀️' : '🌙'}
          </Button>
          <div className="topbar__user">
            <Avatar name={name} src={user?.photoURL} />
            <strong>{name}</strong>
          </div>
          <Button variant="ghost" onClick={() => logout()}>
            Salir
          </Button>
        </div>
      </header>
      <div className="main__content">
        <Suspense fallback={<Spinner full />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}
