import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import {
  setStatus,
  addComment,
  addApprovalEvent,
  deleteContent,
} from '../../features/content/contentApi'
import {
  STATUS_OPTIONS,
  statusById,
  platformById,
  APPROVAL_STATES,
} from '../../features/content/constants'
import './calendar.css'

export default function ContentDetail({ content, clients, onClose, onEdit }) {
  const { user, role } = useAuth()
  const { agencyId } = useTenant()
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)

  if (!content) return null
  const st = statusById(content.status)
  const pf = platformById(content.platform)
  const clientName = clients.find((c) => c.id === content.clientId)?.name || '—'
  const approval = content.approval || {}
  const timeline = [
    ...(approval.history || []).map((h) => ({ ...h, kind: 'event' })),
    ...(approval.comments || []).map((c) => ({ ...c, kind: 'comment', action: c.name })),
  ].sort((a, b) => b.ts - a.ts)

  const canEdit = can(role, 'calendar', 'edit')

  async function changeStatus(e) {
    const status = e.target.value
    setBusy(true)
    await setStatus(agencyId, content.id, status, user.uid)
    await addApprovalEvent(agencyId, content.id, {
      actorRole: role,
      action: `Estado → ${statusById(status)?.label}`,
    }, user.uid)
    setBusy(false)
  }

  async function sendToClient() {
    setBusy(true)
    await setStatus(agencyId, content.id, 'pendiente_cliente', user.uid)
    await addApprovalEvent(agencyId, content.id, {
      actorRole: role,
      action: 'Enviado al cliente para aprobación',
    }, user.uid)
    setBusy(false)
  }

  async function postComment(e) {
    e.preventDefault()
    if (!comment.trim()) return
    setBusy(true)
    await addComment(agencyId, content.id, { name: user.displayName || user.email, text: comment.trim() }, user.uid)
    setComment('')
    setBusy(false)
  }

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar la publicación "${content.title}"?`)) return
    await deleteContent(agencyId, content.id)
    onClose()
  }

  return (
    <Modal open title={content.title} onClose={onClose}>
      <div className="stack">
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div className="row">
            <Badge style={{ background: `${st?.color}22`, color: st?.color }}>{st?.label}</Badge>
            {approval.state && (
              <Badge variant={APPROVAL_STATES[approval.state]?.badge}>
                {APPROVAL_STATES[approval.state]?.label}
              </Badge>
            )}
          </div>
          <span className="field__hint">{pf?.icon} {pf?.label} · {content.date} {content.time}</span>
        </div>

        <div className="form-grid">
          <div><span className="field__hint">Cliente</span><div>{clientName}</div></div>
        </div>
        {content.copy && (<div><span className="field__hint">Copy</span><p>{content.copy}</p></div>)}
        {content.description && (<div><span className="field__hint">Notas</span><p>{content.description}</p></div>)}

        {content.files?.length > 0 && (
          <div>
            <span className="field__hint">Adjuntos</span>
            <div className="attachments">
              {content.files.map((f, i) => (
                <a key={i} href={f.url} target="_blank" rel="noreferrer">📎 {f.name}</a>
              ))}
            </div>
          </div>
        )}

        {canEdit && (
          <div className="form-grid">
            <Field label="Cambiar estado">
              <Select value={content.status} onChange={changeStatus} options={STATUS_OPTIONS} disabled={busy} />
            </Field>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <Button variant="ghost" onClick={sendToClient} disabled={busy}>Enviar a cliente</Button>
            </div>
          </div>
        )}

        <div className="row" style={{ flexWrap: 'wrap' }}>
          {canEdit && <Button variant="ghost" onClick={onEdit}>Editar</Button>}
          {can(role, 'calendar', 'delete') && (
            <Button variant="ghost" onClick={handleDelete} title="Eliminar">🗑️</Button>
          )}
        </div>

        <div>
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 700 }}>Historial y comentarios</h3>
          {canEdit && (
            <form className="row" style={{ marginTop: 'var(--sp-2)' }} onSubmit={postComment}>
              <input className="field__control" placeholder="Comentar…" value={comment} onChange={(e) => setComment(e.target.value)} />
              <Button type="submit" disabled={busy}>Enviar</Button>
            </form>
          )}
          <div className="timeline">
            {timeline.length === 0 && <p className="field__hint">Sin actividad todavía.</p>}
            {timeline.map((t, i) => (
              <div key={i} className="timeline__item">
                <div>
                  {t.kind === 'comment' ? '💬' : '•'} <strong>{t.action}</strong>
                  {t.text ? `: ${t.text}` : ''}
                </div>
                <div className="timeline__time">{new Date(t.ts).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}
