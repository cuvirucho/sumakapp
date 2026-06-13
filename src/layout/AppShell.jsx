import { useState, Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Spinner from '../components/ui/Spinner'
import './layout.css'

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className={collapsed ? 'shell shell--collapsed' : 'shell'}>
      <Sidebar />
      <div className="main">
        <Topbar onToggleSidebar={() => setCollapsed((c) => !c)} />
        <div className="main__content">
          <Suspense fallback={<Spinner full />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
