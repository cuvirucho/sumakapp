import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDoc } from '../../hooks/useDoc'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import { deleteClient } from '../../features/clients/clientsApi'
import { STATUS, PLAN_TIERS } from '../../features/clients/constants'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import Tabs from '../../components/ui/Tabs'
import EmptyState from '../../components/ui/EmptyState'
import ClientFormModal from './ClientFormModal'
import InfoTab from './tabs/InfoTab'
import SocialsTab from './tabs/SocialsTab'
import BrandTab from './tabs/BrandTab'
import PlanTab from './tabs/PlanTab'
import './clients.css'

const TABS = [
  { id: 'info', label: 'Información' },
  { id: 'socials', label: 'Redes sociales' },
  { id: 'brand', label: 'Centro de marca' },
  { id: 'plan', label: 'Plan' },
]

export default function ClientProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { role } = useAuth()
  const { agencyId } = useTenant()
  const { data: client, loading } = useDoc('clients', id)
  const { docs: users } = useCollection('users')

  const [tab, setTab] = useState('info')
  const [editing, setEditing] = useState(false)

  if (loading) return <Spinner full />
  if (!client) {
    return (
      <div className="page">
        <EmptyState
          icon="🔍"
          title="Cliente no encontrado"
          message="Es posible que haya sido eliminado."
          action={<Button onClick={() => navigate('/clients')}>Volver a clientes</Button>}
        />
      </div>
    )
  }

  const canEdit = can(role, 'clients', 'edit')
  const canDelete = can(role, 'clients', 'delete')

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar a "${client.name}"? Esta acción no se puede deshacer.`)) return
    await deleteClient(agencyId, id)
    navigate('/clients')
  }

  return (
    <div className="page">
      <div className="profile__header">
        <Avatar name={client.name} src={client.logoUrl} size={64} />
        <div className="profile__titles">
          <div className="profile__name">{client.name}</div>
          <div className="profile__company">{client.company || '—'}</div>
          <div className="client-card__badges" style={{ marginTop: 'var(--sp-2)' }}>
            <Badge variant={STATUS[client.status]?.badge}>
              {STATUS[client.status]?.label || client.status}
            </Badge>
            <Badge>{PLAN_TIERS[client.plan?.tier] || 'Sin plan'}</Badge>
          </div>
        </div>
        <div className="profile__actions">
          <Button variant="ghost" onClick={() => navigate('/clients')}>← Volver</Button>
          {canEdit && <Button onClick={() => setEditing(true)}>Editar</Button>}
          {canDelete && (
            <Button variant="ghost" onClick={handleDelete} title="Eliminar">🗑️</Button>
          )}
        </div>
      </div>

      <Tabs tabs={TABS} value={tab} onChange={setTab} />

      {tab === 'info' && <InfoTab client={client} users={users} />}
      {tab === 'socials' && <SocialsTab client={client} canEdit={canEdit} />}
      {tab === 'brand' && <BrandTab client={client} canEdit={canEdit} />}
      {tab === 'plan' && <PlanTab client={client} canEdit={canEdit} />}

      {editing && (
        <ClientFormModal
          open={editing}
          client={client}
          users={users}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  )
}
