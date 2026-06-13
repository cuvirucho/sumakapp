import { useMemo, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import ContentFormModal from './ContentFormModal'
import ContentDetail from './ContentDetail'
import { statusById, STATUS_OPTIONS, PLATFORM_OPTIONS } from '../../features/content/constants'
import { updateContent } from '../../features/content/contentApi'
import './calendar.css'

export default function ContentCalendar() {
  const { role, user } = useAuth()
  const { agencyId } = useTenant()
  const { docs: content, loading } = useCollection('content')
  const { docs: clients } = useCollection('clients')

  const [creating, setCreating] = useState(false)
  const [createDate, setCreateDate] = useState(null)
  const [editing, setEditing] = useState(null)
  const [detailId, setDetailId] = useState(null)
  const [fClient, setFClient] = useState('')
  const [fStatus, setFStatus] = useState('')
  const [fPlatform, setFPlatform] = useState('')

  const filtered = useMemo(
    () =>
      content.filter(
        (c) =>
          (!fClient || c.clientId === fClient) &&
          (!fStatus || c.status === fStatus) &&
          (!fPlatform || c.platform === fPlatform),
      ),
    [content, fClient, fStatus, fPlatform],
  )

  const events = useMemo(
    () =>
      filtered.map((c) => ({
        id: c.id,
        title: c.title,
        start: c.time ? `${c.date}T${c.time}` : c.date,
        backgroundColor: statusById(c.status)?.color,
        borderColor: statusById(c.status)?.color,
      })),
    [filtered],
  )

  if (loading) return <Spinner full />

  const canCreate = can(role, 'calendar', 'create')
  const canEdit = can(role, 'calendar', 'edit')
  const detail = detailId ? content.find((c) => c.id === detailId) : null

  function onDateClick(arg) {
    if (!canCreate) return
    setCreateDate(arg.dateStr.slice(0, 10))
    setCreating(true)
  }

  async function onEventDrop(arg) {
    if (!canEdit) return arg.revert()
    const d = arg.event.start
    const date = d.toISOString().slice(0, 10)
    const time = d.toTimeString().slice(0, 5)
    await updateContent(agencyId, arg.event.id, { date, time }, user.uid)
  }

  return (
    <div className="page">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="page__title">Calendario de Contenido</h1>
          <p className="page__subtitle">{content.length} publicaciones.</p>
        </div>
        {canCreate && <Button onClick={() => { setCreateDate(null); setCreating(true) }}>+ Nueva publicación</Button>}
      </div>

      <div className="cal__toolbar">
        <select value={fClient} onChange={(e) => setFClient(e.target.value)}>
          <option value="">Todos los clientes</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
          <option value="">Todos los estados</option>
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select value={fPlatform} onChange={(e) => setFPlatform(e.target.value)}>
          <option value="">Todas las plataformas</option>
          {PLATFORM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        locale="es"
        firstDay={1}
        height="auto"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek',
        }}
        buttonText={{ today: 'Hoy', month: 'Mes', week: 'Semana' }}
        events={events}
        editable={canEdit}
        dateClick={onDateClick}
        eventClick={(arg) => setDetailId(arg.event.id)}
        eventDrop={onEventDrop}
      />

      {creating && (
        <ContentFormModal open defaultDate={createDate} onClose={() => setCreating(false)} />
      )}
      {editing && (
        <ContentFormModal open content={editing} onClose={() => setEditing(null)} />
      )}
      {detail && (
        <ContentDetail
          content={detail}
          clients={clients}
          onClose={() => setDetailId(null)}
          onEdit={() => { setEditing(detail); setDetailId(null) }}
        />
      )}
    </div>
  )
}
