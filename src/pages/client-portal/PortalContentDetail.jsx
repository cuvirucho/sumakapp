import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import {
  clientApprove,
  clientReject,
  clientRequestChanges,
} from '../../features/content/contentApi'
import {
  statusById,
  platformById,
  APPROVAL_STATES,
} from '../../features/content/constants'
import '../calendar/calendar.css'

/** Client-facing approval modal: approve / reject / request changes + comment. */
export default function PortalContentDetail({ content, onClose }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)

  if (!content) return null
  const st = statusById(content.status)
  const pf = platformById(content.platform)
  const approval = content.approval || {}
  const history = [...(approval.history || [])].sort((a, b) => b.ts - a.ts)
  const decided = approval.state === 'aprobado'

  async function act(fn) {
    setBusy(true)
    await fn(agencyId, content.id, text.trim(), user)
    setText('')
    setBusy(false)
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

        {content.copy && (<div><span className="field__hint">Copy</span><p>{content.copy}</p></div>)}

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

        {!decided ? (
          <>
            <textarea
              className="field__control"
              style={{ minHeight: 70, padding: 'var(--sp-2) var(--sp-3)' }}
              placeholder="Comentario (opcional para aprobar; recomendado al pedir cambios)…"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <Button onClick={() => act(clientApprove)} disabled={busy}>✓ Aprobar</Button>
              <Button variant="ghost" onClick={() => act(clientRequestChanges)} disabled={busy}>Solicitar cambios</Button>
              <Button variant="ghost" onClick={() => act(clientReject)} disabled={busy}>Rechazar</Button>
            </div>
          </>
        ) : (
          <p className="field__hint">Este contenido ya fue aprobado. ¡Gracias!</p>
        )}

        <div>
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 700 }}>Historial</h3>
          <div className="timeline">
            {history.length === 0 && <p className="field__hint">Sin actividad todavía.</p>}
            {history.map((h, i) => (
              <div key={i} className="timeline__item">
                <div>{h.action}{h.text ? `: ${h.text}` : ''}</div>
                <div className="timeline__time">{new Date(h.ts).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}
