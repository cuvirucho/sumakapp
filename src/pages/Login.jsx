import { useState } from 'react'
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import './login.css'

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname || '/'} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (err) {
      setError(mapAuthError(err.code))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login">
      <form className="login__card card" onSubmit={handleSubmit}>
        <div className="login__brand">
          <span className="login__mark">✦</span>
          <span>PixleMaster</span>
        </div>
        <h1 className="login__title">Inicia sesión</h1>
        <p className="login__subtitle">Gestiona toda tu agencia desde un solo lugar.</p>

        <label className="login__field">
          <span>Correo</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="tucorreo@agencia.com"
          />
        </label>
        <label className="login__field">
          <span>Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="••••••••"
          />
        </label>

        {error && <p className="login__error">{error}</p>}

        <Button type="submit" block disabled={submitting}>
          {submitting ? 'Entrando…' : 'Entrar'}
        </Button>

        <p className="login__subtitle" style={{ textAlign: 'center', marginTop: 0 }}>
          ¿Nueva agencia? <Link to="/registro">Crear agencia</Link>
        </p>
      </form>
    </div>
  )
}

function mapAuthError(code) {
  switch (code) {
    case 'auth/invalid-email':
      return 'El correo no es válido.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos.'
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Inténtalo más tarde.'
    default:
      return 'No se pudo iniciar sesión. Verifica tu conexión y configuración.'
  }
}
