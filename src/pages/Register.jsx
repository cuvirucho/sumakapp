import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createAgencyAccount } from '../firebase/functions'
import { uploadFile } from '../firebase/storage'
import { agencyDoc } from '../firebase/db'
import { updateDoc } from 'firebase/firestore'
import Button from '../components/ui/Button'
import './login.css'
import './register.css'

export default function Register() {
  const { login, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()

  const [setupKey, setSetupKey] = useState('')
  const [agencyName, setAgencyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [primary, setPrimary] = useState('#6366f1')
  const [logo, setLogo] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && isAuthenticated) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = await createAgencyAccount({
        setupKey,
        agencyName,
        email,
        password,
        colors: { primary },
      })
      const { agencyId } = data

      // Sign in so the ID token carries the new super_admin claims.
      await login(email, password)

      // The logo needs the agencyId claim (Storage rules), so it uploads now.
      if (logo) {
        const logoUrl = await uploadFile(agencyId, ['branding', `logo_${Date.now()}`], logo)
        await updateDoc(agencyDoc(agencyId), { logoUrl })
      }

      navigate('/', { replace: true })
    } catch (err) {
      setError(mapError(err))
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
        <h1 className="login__title">Crea tu agencia</h1>
        <p className="login__subtitle">Configura tu cuenta de administrador, marca y logo.</p>

        <label className="login__field">
          <span>Clave de configuración</span>
          <input
            type="password"
            value={setupKey}
            onChange={(e) => setSetupKey(e.target.value)}
            required
            placeholder="Clave de invitación"
          />
        </label>
        <label className="login__field">
          <span>Nombre de la agencia</span>
          <input
            type="text"
            value={agencyName}
            onChange={(e) => setAgencyName(e.target.value)}
            required
            placeholder="Mi Agencia"
          />
        </label>
        <label className="login__field">
          <span>Correo</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="admin@agencia.com"
          />
        </label>
        <label className="login__field">
          <span>Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="Mínimo 6 caracteres"
          />
        </label>

        <label className="login__field register__color">
          <span>Color de marca</span>
          <div className="register__color-row">
            <input
              type="color"
              value={primary}
              onChange={(e) => setPrimary(e.target.value)}
            />
            <code>{primary}</code>
          </div>
        </label>

        <label className="login__field">
          <span>Logo (opcional)</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setLogo(e.target.files?.[0] ?? null)}
          />
        </label>

        {error && <p className="login__error">{error}</p>}

        <Button type="submit" block disabled={submitting}>
          {submitting ? 'Creando…' : 'Crear agencia'}
        </Button>

        <p className="register__footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </div>
  )
}

function mapError(err) {
  switch (err?.code) {
    case 'functions/permission-denied':
      return 'Clave de configuración inválida.'
    case 'functions/already-exists':
      return 'Ya existe una cuenta con ese correo.'
    case 'functions/invalid-argument':
      return err.message || 'Revisa los datos del formulario.'
    default:
      return 'No se pudo crear la agencia. Verifica tu conexión y configuración.'
  }
}
