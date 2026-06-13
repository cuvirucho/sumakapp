import { useState } from 'react'
import Field from '../../../components/ui/Field'
import Button from '../../../components/ui/Button'
import { useAuth } from '../../../context/AuthContext'
import { useTenant } from '../../../context/TenantContext'
import { uploadFile } from '../../../firebase/storage'
import { updateClientSection } from '../../../features/clients/clientsApi'

const toList = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)

const hasAny = (brand = {}) =>
  (brand.palette || []).length > 0 ||
  (brand.fonts || []).length > 0 ||
  ['slogan', 'audience', 'tone', 'values'].some((k) => (brand[k] || '').trim() !== '') ||
  !!brand.logoSecondaryUrl ||
  !!brand.manualUrl

export default function BrandTab({ client, canEdit }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const brand = client.brand || {}

  const [form, setForm] = useState({
    paletteText: (brand.palette || []).join(', '),
    fontsText: (brand.fonts || []).join(', '),
    audience: brand.audience || '',
    tone: brand.tone || '',
    slogan: brand.slogan || '',
    values: brand.values || '',
  })
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(() => !hasAny(brand))
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const palette = toList(form.paletteText)

  async function save(extra = {}) {
    setSaving(true)
    const next = {
      ...brand,
      palette: toList(form.paletteText),
      fonts: toList(form.fontsText),
      audience: form.audience,
      tone: form.tone,
      slogan: form.slogan,
      values: form.values,
      ...extra,
    }
    await updateClientSection(agencyId, client.id, { brand: next }, user.uid)
    setSaving(false)
  }

  async function upload(field, file) {
    if (!file) return
    const url = await uploadFile(agencyId, ['clients', client.id, 'brand', `${field}_${Date.now()}`], file)
    await save({ [field]: url })
  }

  if (!editing) {
    const fonts = brand.fonts || []
    const texts = [
      { key: 'slogan', label: 'Eslogan' },
      { key: 'audience', label: 'Público objetivo' },
      { key: 'tone', label: 'Tono de comunicación' },
      { key: 'values', label: 'Valores de marca' },
    ].filter((t) => (brand[t.key] || '').trim() !== '')
    return (
      <div className="tab-section">
        <div className="socials-view">
          {(brand.palette || []).length > 0 && (
            <div className="socials-view__row">
              <dt>Paleta de colores</dt>
              <dd>
                <div className="palette">
                  {brand.palette.map((c, i) => (
                    <span key={i} className="palette__swatch" style={{ background: c }} title={c} />
                  ))}
                </div>
              </dd>
            </div>
          )}
          {fonts.length > 0 && (
            <div className="socials-view__row">
              <dt>Tipografías</dt>
              <dd>{fonts.join(', ')}</dd>
            </div>
          )}
          {texts.map((t) => (
            <div key={t.key} className="socials-view__row">
              <dt>{t.label}</dt>
              <dd className="brand-view__text">{brand[t.key]}</dd>
            </div>
          ))}
          {(brand.logoSecondaryUrl || brand.manualUrl) && (
            <div className="socials-view__row">
              <dt>Archivos</dt>
              <dd>
                <div className="row">
                  {brand.logoSecondaryUrl && <a href={brand.logoSecondaryUrl} target="_blank" rel="noreferrer">Ver logo secundario</a>}
                  {brand.manualUrl && <a href={brand.manualUrl} target="_blank" rel="noreferrer">Ver manual</a>}
                </div>
              </dd>
            </div>
          )}
        </div>
        {canEdit && (
          <div>
            <Button onClick={() => setEditing(true)}>Modificar marca</Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="tab-section">
      <Field label="Paleta de colores" hint="Códigos hex separados por coma, ej. #6366f1, #14161a" value={form.paletteText} onChange={set('paletteText')} disabled={!canEdit} />
      {palette.length > 0 && (
        <div className="palette">
          {palette.map((c, i) => (
            <span key={i} className="palette__swatch" style={{ background: c }} title={c} />
          ))}
        </div>
      )}
      <Field label="Tipografías" hint="Separadas por coma" value={form.fontsText} onChange={set('fontsText')} disabled={!canEdit} />
      <Field label="Eslogan" value={form.slogan} onChange={set('slogan')} disabled={!canEdit} />
      <Field label="Público objetivo" textarea value={form.audience} onChange={set('audience')} disabled={!canEdit} />
      <Field label="Tono de comunicación" textarea value={form.tone} onChange={set('tone')} disabled={!canEdit} />
      <Field label="Valores de marca" textarea value={form.values} onChange={set('values')} disabled={!canEdit} />

      {canEdit && (
        <>
          <div className="form-grid">
            <Field label="Logo secundario" type="file" accept="image/*" onChange={(e) => upload('logoSecondaryUrl', e.target.files?.[0])} />
            <Field label="Manual de marca" type="file" onChange={(e) => upload('manualUrl', e.target.files?.[0])} />
          </div>
          <div className="row">
            {brand.logoSecondaryUrl && <a href={brand.logoSecondaryUrl} target="_blank" rel="noreferrer">Ver logo secundario</a>}
            {brand.manualUrl && <a href={brand.manualUrl} target="_blank" rel="noreferrer">Ver manual</a>}
          </div>
          <div>
            <Button onClick={async () => { await save(); setEditing(false) }} disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
          </div>
        </>
      )}
    </div>
  )
}
