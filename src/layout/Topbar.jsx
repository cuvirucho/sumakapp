import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { ROLE_LABELS } from '../rbac/permissions'
import Avatar from '../components/ui/Avatar'
import Button from '../components/ui/Button'
import NotificationsBell from './NotificationsBell'

export default function Topbar({ onToggleSidebar }) {
  const { user, role, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const displayName = user?.displayName || user?.email || 'Usuario'

  return (
    <header className="topbar">
      <div className="topbar__left">
        <Button variant="ghost" icon onClick={onToggleSidebar} title="Contraer menú">
          ☰
        </Button>
      </div>
      <div className="topbar__right">
        <Button variant="ghost" icon onClick={toggleTheme} title="Cambiar tema">
          {theme === 'dark' ? '☀️' : '🌙'}
        </Button>
        <NotificationsBell />
        <div className="topbar__user">
          <Avatar name={displayName} src={user?.photoURL} />
          <div className="topbar__user-meta">
            <strong>{displayName}</strong>
            <span className="topbar__user-role">{ROLE_LABELS[role] || role || '—'}</span>
          </div>
        </div>
        <Button variant="ghost" onClick={() => logout()}>
          Salir
        </Button>
      </div>
    </header>
  )
}
