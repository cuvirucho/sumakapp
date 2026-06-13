import { useMemo, useState } from 'react'
import { where } from 'firebase/firestore'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import PortalContentDetail from './PortalContentDetail'
import { statusById, platformById, APPROVAL_STATES } from '../../features/content/constants'
import '../calendar/calendar.css'

export default function PortalContent() {
  const { clientId } = useAuth()
  // The clientId filter is required: Firestore rules only allow a client to
  // read content matching their own clientId.
  const constraints = useMemo(() => (clientId ? [where('clientId', '==', clientId)] : []), [clientId])
  const { docs, loading } = useCollection('content', constraints)
  const [openId, setOpenId] = useState(null)

  if (loading) return <Spinner full />
  const open = openId ? docs.find((d) => d.id === openId) : null
  const sorted = [...docs].sort((a, b) => (a.date < b.date ? 1 : -1))

  return (
    <div className="page">
      <h1 className="page__title">Tu contenido</h1>
      <p className="page__subtitle">Revisa y aprueba las publicaciones de tu marca.</p>

      {sorted.length === 0 ? (
        <EmptyState icon="🗓️" title="Sin publicaciones" message="Aún no hay contenido para revisar." />
      ) : (
        <div className="portal-grid">
          {sorted.map((c) => {
            const st = statusById(c.status)
            const pf = platformById(c.platform)
            return (
              <Card key={c.id} className="portal-card" onClick={() => setOpenId(c.id)}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <strong>{c.title}</strong>
                  <span>{pf?.icon}</span>
                </div>
                <span className="field__hint">{c.date} {c.time}</span>
                <div className="row">
                  <Badge style={{ background: `${st?.color}22`, color: st?.color }}>{st?.label}</Badge>
                  {c.approval?.state && (
                    <Badge variant={APPROVAL_STATES[c.approval.state]?.badge}>
                      {APPROVAL_STATES[c.approval.state]?.label}
                    </Badge>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {open && <PortalContentDetail content={open} onClose={() => setOpenId(null)} />}
    </div>
  )
}
