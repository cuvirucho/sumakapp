import { useMemo, useRef, useState } from 'react'
import { useCollection } from '../../hooks/useCollection'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { can } from '../../rbac/can'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import { CATEGORIES, CATEGORY_OPTIONS, categoryById, isImage } from '../../features/media/constants'
import { uploadMedia, deleteMedia } from '../../features/media/mediaApi'
import './media.css'

function humanSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function MediaLibrary() {
  const { role, user } = useAuth()
  const { agencyId } = useTenant()
  const { docs: media, loading } = useCollection('media')

  const [cat, setCat] = useState('')
  const [search, setSearch] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return media.filter((m) => {
      if (cat && m.category !== cat) return false
      if (q) {
        const hay = `${m.name} ${(m.tags || []).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [media, cat, search])

  if (loading) return <Spinner full />

  const canUpload = can(role, 'media', 'create')
  const canDelete = can(role, 'media', 'delete')

  async function handleDelete(m) {
    if (!window.confirm(`¿Eliminar "${m.name}" de la biblioteca?`)) return
    await deleteMedia(agencyId, m.id)
  }

  return (
    <div className="page">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1 className="page__title">Biblioteca Multimedia</h1>
          <p className="page__subtitle">{media.length} archivos.</p>
        </div>
        {canUpload && <Button onClick={() => setUploadOpen(true)}>+ Subir archivo</Button>}
      </div>

      <div className="media__layout">
        <div className="media__cats">
          <button className={cat === '' ? 'media__cat is-active' : 'media__cat'} onClick={() => setCat('')}>
            📁 Todos
          </button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={cat === c.id ? 'media__cat is-active' : 'media__cat'} onClick={() => setCat(c.id)}>
              {c.icon} {c.label}
            </button>
          ))}
        </div>

        <div className="media__main">
          <div className="media__bar">
            <input
              className="field__control"
              style={{ maxWidth: 320 }}
              placeholder="Buscar por nombre o etiqueta…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon="🗂️" title="Sin archivos" message="No hay archivos en esta vista." />
          ) : (
            <div className="media__grid">
              {filtered.map((m) => (
                <div key={m.id} className="mtile">
                  <div className="mtile__preview">
                    {isImage(m.type) ? <img src={m.url} alt={m.name} /> : (categoryById(m.category)?.icon || '📄')}
                  </div>
                  <div className="mtile__body">
                    <span className="mtile__name">{m.name}</span>
                    <span className="field__hint">{humanSize(m.size)}</span>
                    {m.tags?.length > 0 && (
                      <div className="mtile__tags">
                        {m.tags.map((t, i) => <Badge key={i}>{t}</Badge>)}
                      </div>
                    )}
                    <div className="mtile__actions">
                      <a href={m.url} target="_blank" rel="noreferrer">
                        <Button variant="ghost">Ver</Button>
                      </a>
                      {canDelete && <Button variant="ghost" onClick={() => handleDelete(m)} title="Eliminar">🗑️</Button>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {uploadOpen && (
        <UploadModal agencyId={agencyId} uid={user.uid} onClose={() => setUploadOpen(false)} />
      )}
    </div>
  )
}

function UploadModal({ agencyId, uid, onClose }) {
  const fileRef = useRef(null)
  const [category, setCategory] = useState('logos')
  const [tags, setTags] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const file = fileRef.current?.files?.[0]
    if (!file) return setError('Selecciona un archivo.')
    setError('')
    setBusy(true)
    try {
      await uploadMedia(
        agencyId,
        { file, category, tags: tags.split(',').map((t) => t.trim()).filter(Boolean) },
        uid,
      )
      onClose()
    } catch (err) {
      console.error(err)
      setError('No se pudo subir el archivo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open title="Subir archivo" onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Archivo *">
          <input ref={fileRef} type="file" />
        </Field>
        <Field label="Categoría">
          <Select value={category} onChange={(e) => setCategory(e.target.value)} options={CATEGORY_OPTIONS} />
        </Field>
        <Field label="Etiquetas" hint="Separadas por coma" value={tags} onChange={(e) => setTags(e.target.value)} />

        {error && <p className="form-error">{error}</p>}

        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Subiendo…' : 'Subir'}</Button>
        </div>
      </form>
    </Modal>
  )
}
