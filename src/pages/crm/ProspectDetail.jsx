import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import {
  addActivity,
  deleteProspect,
  convertToClient,
} from '../../features/prospects/prospectsApi'
import { stageById } from '../../features/prospects/constants'

const ACTIVITY_LABELS = { note: '📝', move: '➡️', system: 'ℹ️' }

export default function ProspectDetail({ prospect, users, onClose, onEdit }) {
  const { user, role } = useAuth()
  const { agencyId } = useTenant()
  const navigate = useNavigate()
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  if (!prospect) return null
  const stage = stageById(prospect.stage)
  const ownerName = users.find((u) => u.id === prospect.ownerUid)?.name
    || users.find((u) => u.id === prospect.ownerUid)?.email
    || '—'
  const activities = [...(prospect.activities || [])].sort((a, b) => b.ts - a.ts)

  async function handleAddNote(e) {
    e.preventDefault()
    if (!note.trim()) return
    setBusy(true)
    await addActivity(agencyId, prospect.id, { type: 'note', text: note.trim() }, user.uid)
    setNote('')
    setBusy(false)
  }

  async function handleConvert() {
    if (!window.confirm(`¿Convertir a "${prospect.name}" en cliente?`)) return
    setBusy(true)
    const clientId = await convertToClient(agencyId, prospect, user.uid)
    onClose()
    navigate(`/clients/${clientId}`)
  }

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar el prospecto "${prospect.name}"?`)) return
    await deleteProspect(agencyId, prospect.id)
    onClose()
  }

  return (
    <Modal open title={prospect.name} onClose={onClose}>
      <div className="stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <Badge style={{ background: `${stage?.color}22`, color: stage?.color }}>
            {stage?.label}
          </Badge>
          {prospect.budget != null && <strong>${prospect.budget}</strong>}
        </div>

        <div className="form-grid">
          <div><span className="field__hint">Empresa</span><div>{prospect.company || '—'}</div></div>
          <div><span className="field__hint">Responsable</span><div>{ownerName}</div></div>
          <div><span className="field__hint">Teléfono</span><div>{prospect.phone || '—'}</div></div>
          <div><span className="field__hint">Correo</span><div>{prospect.email || '—'}</div></div>
          <div><span className="field__hint">Servicio</span><div>{prospect.service || '—'}</div></div>
        </div>
        {prospect.notes && (
          <div><span className="field__hint">Notas</span><p>{prospect.notes}</p></div>
        )}

        <div className="row" style={{ flexWrap: 'wrap' }}>
          {can(role, 'crm', 'edit') && <Button variant="ghost" onClick={onEdit}>Editar</Button>}
          {can(role, 'crm', 'edit') && !prospect.convertedClientId && (
            <Button onClick={handleConvert} disabled={busy}>Convertir a cliente</Button>
          )}
          {can(role, 'crm', 'delete') && (
            <Button variant="ghost" onClick={handleDelete} title="Eliminar">🗑️</Button>
          )}
        </div>

        <div>
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 700 }}>Historial</h3>
          {can(role, 'crm', 'edit') && (
            <form className="row" style={{ marginTop: 'var(--sp-2)' }} onSubmit={handleAddNote}>
              <input
                className="field__control"
                placeholder="Añadir nota…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button type="submit" disabled={busy}>Añadir</Button>
            </form>
          )}
          <div className="history">
            {activities.length === 0 && <p className="field__hint">Sin actividad todavía.</p>}
            {activities.map((a, i) => (
              <div key={i} className="history__item">
                <div>{ACTIVITY_LABELS[a.type] || '•'} {a.text}</div>
                <div className="history__time">{new Date(a.ts).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}
