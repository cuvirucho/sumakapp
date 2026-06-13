import { useMemo, useState } from 'react'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import ProspectFormModal from './ProspectFormModal'
import ProspectDetail from './ProspectDetail'
import { STAGES, stageById } from '../../features/prospects/constants'
import { moveProspect, addActivity } from '../../features/prospects/prospectsApi'
import './crm.css'

export default function CrmBoard() {
  const { role, user } = useAuth()
  const { agencyId } = useTenant()
  const { docs: prospects, loading } = useCollection('prospects')
  const { docs: users } = useCollection('users')

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null) // prospect being edited
  const [detail, setDetail] = useState(null) // prospect id shown in detail
  const [dragId, setDragId] = useState(null)
  const [overStage, setOverStage] = useState(null)

  const active = useMemo(() => prospects.filter((p) => !p.archived), [prospects])
  const byStage = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((s) => [s.id, []]))
    for (const p of active) (map[p.stage] || map.nuevo).push(p)
    return map
  }, [active])

  if (loading) return <Spinner full />

  const canEdit = can(role, 'crm', 'edit')
  const detailProspect = detail ? active.find((p) => p.id === detail) : null

  async function handleDrop(stageId) {
    setOverStage(null)
    const id = dragId
    setDragId(null)
    if (!id) return
    const p = active.find((x) => x.id === id)
    if (!p || p.stage === stageId) return
    await moveProspect(agencyId, id, stageId, user.uid)
    await addActivity(
      agencyId,
      id,
      { type: 'move', text: `Movido a ${stageById(stageId)?.label}` },
      user.uid,
    )
  }

  return (
    <div className="page">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="page__title">CRM de Prospectos</h1>
          <p className="page__subtitle">{active.length} prospectos en el embudo.</p>
        </div>
        {can(role, 'crm', 'create') && (
          <Button onClick={() => setCreating(true)}>+ Nuevo prospecto</Button>
        )}
      </div>

      <div className="crm__board">
        {STAGES.map((s) => {
          const list = byStage[s.id] || []
          const sum = list.reduce((acc, p) => acc + (Number(p.budget) || 0), 0)
          return (
            <div
              key={s.id}
              className={overStage === s.id ? 'kcol is-dragover' : 'kcol'}
              onDragOver={(e) => {
                if (!canEdit) return
                e.preventDefault()
                setOverStage(s.id)
              }}
              onDragLeave={() => setOverStage((cur) => (cur === s.id ? null : cur))}
              onDrop={() => canEdit && handleDrop(s.id)}
            >
              <div className="kcol__head">
                <span className="kcol__title">
                  <span className="kcol__dot" style={{ background: s.color }} />
                  {s.label}
                </span>
                <span className="kcol__count">{list.length}</span>
              </div>
              <div className="kcol__body">
                {list.map((p) => (
                  <div
                    key={p.id}
                    className={dragId === p.id ? 'pcard is-dragging' : 'pcard'}
                    draggable={canEdit}
                    onDragStart={() => setDragId(p.id)}
                    onDragEnd={() => setDragId(null)}
                    onClick={() => setDetail(p.id)}
                  >
                    <div className="pcard__name">{p.name}</div>
                    {p.company && <div className="pcard__company">{p.company}</div>}
                    <div className="pcard__meta">
                      <span>{p.service || '—'}</span>
                      <span>{p.budget != null ? `$${p.budget}` : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
              {sum > 0 && <div className="kcol__sum">Total: ${sum.toLocaleString()}</div>}
            </div>
          )
        })}
      </div>

      {creating && (
        <ProspectFormModal
          open
          users={users}
          onClose={() => setCreating(false)}
        />
      )}
      {editing && (
        <ProspectFormModal
          open
          prospect={editing}
          users={users}
          onClose={() => setEditing(null)}
        />
      )}
      {detailProspect && (
        <ProspectDetail
          prospect={detailProspect}
          users={users}
          onClose={() => setDetail(null)}
          onEdit={() => {
            setEditing(detailProspect)
            setDetail(null)
          }}
        />
      )}
    </div>
  )
}
