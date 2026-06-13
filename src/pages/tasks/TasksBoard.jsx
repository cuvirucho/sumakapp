import { useMemo, useState } from 'react'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'
import Spinner from '../../components/ui/Spinner'
import TaskFormModal from './TaskFormModal'
import { COLUMNS } from '../../features/tasks/constants'
import { PRIORITIES } from '../../features/tasks/constants'
import { moveTask } from '../../features/tasks/tasksApi'
import './tasks.css'

const today = () => new Date().toISOString().slice(0, 10)

export default function TasksBoard() {
  const { role, user } = useAuth()
  const { agencyId } = useTenant()
  const { docs: tasks, loading } = useCollection('tasks')
  const { docs: users } = useCollection('users')

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [dragId, setDragId] = useState(null)
  const [overCol, setOverCol] = useState(null)

  const userById = useMemo(
    () => Object.fromEntries(users.map((u) => [u.id, u.name || u.email || u.id])),
    [users],
  )
  const byColumn = useMemo(() => {
    const map = Object.fromEntries(COLUMNS.map((c) => [c.id, []]))
    for (const t of tasks) (map[t.column] || map.pendiente).push(t)
    return map
  }, [tasks])

  if (loading) return <Spinner full />

  const canEdit = can(role, 'tasks', 'edit')

  async function handleDrop(col) {
    setOverCol(null)
    const id = dragId
    setDragId(null)
    if (!id) return
    const t = tasks.find((x) => x.id === id)
    if (!t || t.column === col) return
    await moveTask(agencyId, id, col, user.uid)
  }

  return (
    <div className="page">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="page__title">Tareas</h1>
          <p className="page__subtitle">{tasks.length} tareas del equipo.</p>
        </div>
        {can(role, 'tasks', 'create') && (
          <Button onClick={() => setCreating(true)}>+ Nueva tarea</Button>
        )}
      </div>

      <div className="tboard">
        {COLUMNS.map((col) => {
          const list = byColumn[col.id] || []
          return (
            <div
              key={col.id}
              className={overCol === col.id ? 'tcol is-dragover' : 'tcol'}
              onDragOver={(e) => { if (canEdit) { e.preventDefault(); setOverCol(col.id) } }}
              onDragLeave={() => setOverCol((c) => (c === col.id ? null : c))}
              onDrop={() => canEdit && handleDrop(col.id)}
            >
              <div className="tcol__head">
                <span className="tcol__head-left">
                  <span className="tcol__dot" style={{ background: col.color }} />
                  {col.label}
                </span>
                <span className="tcol__count">{list.length}</span>
              </div>
              <div className="tcol__body">
                {list.map((t) => {
                  const overdue = t.dueDate && t.dueDate < today() && t.column !== 'finalizado'
                  const prio = PRIORITIES[t.priority]
                  return (
                    <div
                      key={t.id}
                      className={dragId === t.id ? 'tcard is-dragging' : 'tcard'}
                      draggable={canEdit}
                      onDragStart={() => setDragId(t.id)}
                      onDragEnd={() => setDragId(null)}
                      onClick={() => setEditing(t)}
                    >
                      <div className="tcard__title">{t.title}</div>
                      <div className="tcard__foot">
                        {prio?.badge ? <Badge variant={prio.badge}>{prio.label}</Badge> : <span className="field__hint">{prio?.label}</span>}
                        {t.assigneeUid && <Avatar name={userById[t.assigneeUid]} size={26} />}
                      </div>
                      {t.dueDate && (
                        <div className={overdue ? 'tcard__due is-overdue' : 'tcard__due'}>
                          📅 {t.dueDate}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {creating && <TaskFormModal open onClose={() => setCreating(false)} />}
      {editing && <TaskFormModal open task={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
