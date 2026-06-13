import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { useTenant } from '../../context/TenantContext'
import { createPayment, updatePayment, deletePayment } from '../../features/finance/financeApi'
import { EMPTY_PAYMENT, PAYMENT_STATUS_OPTIONS } from '../../features/finance/constants'

export default function PaymentFormModal({ open, payment, clients, onClose }) {
  const { user } = useAuth()
  const { agencyId } = useTenant()
  const isEdit = !!payment
  const [form, setForm] = useState(() => ({ ...EMPTY_PAYMENT, ...payment }))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.amount || !form.date) return setError('Monto y fecha son obligatorios.')
    setError('')
    setSaving(true)
    try {
      const payload = {
        clientId: form.clientId || null,
        concept: form.concept,
        amount: Number(form.amount),
        date: form.date,
        status: form.status,
      }
      if (isEdit) await updatePayment(agencyId, payment.id, payload, user.uid)
      else await createPayment(agencyId, payload, user.uid)
      onClose()
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar el pago.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('¿Eliminar este pago?')) return
    await deletePayment(agencyId, payment.id)
    onClose()
  }

  return (
    <Modal open={open} title={isEdit ? 'Editar pago' : 'Nuevo pago'} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Cliente">
          <Select value={form.clientId || ''} onChange={set('clientId')}
            options={clients.map((c) => ({ value: c.id, label: c.name }))} placeholder="Sin asignar" />
        </Field>
        <Field label="Concepto" value={form.concept} onChange={set('concept')} placeholder="Mensualidad, campaña…" />
        <div className="form-grid">
          <Field label="Monto *" type="number" min="0" value={form.amount} onChange={set('amount')} />
          <Field label="Fecha *" type="date" value={form.date || ''} onChange={set('date')} />
        </div>
        <Field label="Estado">
          <Select value={form.status} onChange={set('status')} options={PAYMENT_STATUS_OPTIONS} />
        </Field>

        {error && <p className="form-error">{error}</p>}

        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span>{isEdit && <Button type="button" variant="ghost" onClick={handleDelete}>🗑️</Button>}</span>
          <span className="row">
            <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
          </span>
        </div>
      </form>
    </Modal>
  )
}
