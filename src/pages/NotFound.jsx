import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="page" style={{ textAlign: 'center' }}>
      <h1 className="page__title">404</h1>
      <p className="page__subtitle">La página que buscas no existe.</p>
      <Link to="/">
        <Button>Volver al inicio</Button>
      </Link>
    </div>
  )
}
