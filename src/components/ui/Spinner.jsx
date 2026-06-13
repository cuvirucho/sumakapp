import './ui.css'

export default function Spinner({ full = false }) {
  return <div className={full ? 'spinner spinner--full' : 'spinner'} role="status" aria-label="Cargando" />
}
