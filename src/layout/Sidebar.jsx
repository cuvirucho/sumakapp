import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './nav'
import { can } from '../rbac/can'
import { useAuth } from '../context/AuthContext'

export default function Sidebar() {
  const { role } = useAuth()
  const items = NAV_ITEMS.filter((item) => can(role, item.resource, 'view'))

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__brand-mark">✦</span>
        <span>PixleMaster</span>
      </div>
      <nav className="sidebar__nav">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              isActive ? 'sidebar__link is-active' : 'sidebar__link'
            }
          >
            <span className="sidebar__icon">{item.icon}</span>
            <span className="sidebar__label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
