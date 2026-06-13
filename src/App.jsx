import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { TenantProvider } from './context/TenantContext'
import BrandTheme from './context/BrandTheme'
import { router } from './router'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TenantProvider>
          <BrandTheme />
          <RouterProvider router={router} />
        </TenantProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
