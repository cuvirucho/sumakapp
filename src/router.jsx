import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import ProtectedRoute from './rbac/ProtectedRoute'
import RoleGate from './rbac/RoleGate'
import AppShell from './layout/AppShell'
import Login from './pages/Login'
import Register from './pages/Register'
import NotFound from './pages/NotFound'
import ClientPortal from './pages/client-portal/ClientPortal'

// Route-level pages are lazy-loaded so each module ships in its own chunk
// (keeps the initial bundle small; heavy deps like FullCalendar/Recharts split out).
const Dashboard = lazy(() => import('./pages/Dashboard'))
const CrmBoard = lazy(() => import('./pages/crm/CrmBoard'))
const ClientsList = lazy(() => import('./pages/clients/ClientsList'))
const ClientProfile = lazy(() => import('./pages/clients/ClientProfile'))
const ContentCalendar = lazy(() => import('./pages/calendar/ContentCalendar'))
const TasksBoard = lazy(() => import('./pages/tasks/TasksBoard'))
const MediaLibrary = lazy(() => import('./pages/media/MediaLibrary'))
const MetricsPage = lazy(() => import('./pages/metrics/MetricsPage'))
const FinancePage = lazy(() => import('./pages/finance/FinancePage'))
const ReportsPage = lazy(() => import('./pages/reports/ReportsPage'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'))
const AssistantPage = lazy(() => import('./pages/ai/AssistantPage'))
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage'))
const PortalHome = lazy(() => import('./pages/client-portal/PortalHome'))
const PortalContent = lazy(() => import('./pages/client-portal/PortalContent'))
const PortalMetrics = lazy(() => import('./pages/client-portal/PortalMetrics'))
const PortalReport = lazy(() => import('./pages/client-portal/PortalReport'))
const PortalBilling = lazy(() => import('./pages/client-portal/PortalBilling'))

// Helper to wrap a module page behind its permission gate.
const gated = (resource, element) => <RoleGate resource={resource}>{element}</RoleGate>

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/registro', element: <Register /> },

  // Agency (staff) area
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: gated('dashboard', <Dashboard />) },
          { path: 'crm', element: gated('crm', <CrmBoard />) },
          { path: 'clients', element: gated('clients', <ClientsList />) },
          { path: 'clients/:id', element: gated('clients', <ClientProfile />) },
          { path: 'calendar', element: gated('calendar', <ContentCalendar />) },
          { path: 'tasks', element: gated('tasks', <TasksBoard />) },
          { path: 'media', element: gated('media', <MediaLibrary />) },
          { path: 'metrics', element: gated('metrics', <MetricsPage />) },
          { path: 'finance', element: gated('finance', <FinancePage />) },
          { path: 'reports', element: gated('reports', <ReportsPage />) },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'ai', element: gated('ai', <AssistantPage />) },
          { path: 'settings', element: gated('settings', <SettingsPage />) },
        ],
      },
    ],
  },

  // Client portal (separate shell, scoped to the client's own data)
  {
    element: <ProtectedRoute clientArea />,
    children: [
      {
        path: 'portal',
        element: <ClientPortal />,
        children: [
          { index: true, element: <PortalHome /> },
          { path: 'content', element: <PortalContent /> },
          { path: 'metrics', element: <PortalMetrics /> },
          { path: 'report', element: <PortalReport /> },
          { path: 'billing', element: <PortalBilling /> },
        ],
      },
    ],
  },

  { path: '404', element: <NotFound /> },
  { path: '*', element: <Navigate to="/404" replace /> },
])
