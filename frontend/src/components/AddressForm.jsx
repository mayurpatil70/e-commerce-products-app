import { useState } from 'react'
import { api } from '../api.js'
import { STATES } from '../site.js'
import { Field, PhoneField, Problem, useAction } from './ui.jsx'

export default function AddressForm({ address, defaults, onSaved, onCancel }) {
  const [form, setForm] = useState(address || { name: defaults?.name || '', phone: defaults?.phone || '', line1: '', line2: '', city: '', state: '', pincode: '' })
  const { busy, error, run } = useAction()
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const { id } = address ? await api.put(`/addresses/${address.id}`, form) : await api.post('/addresses', form)
      onSaved(id)
    })
  }
  return (
    <form className="form" onSubmit={save}>
      <div className="two">
        <Field label="Full name" value={form.name} onChange={set('name')} required maxLength={100} autoComplete="name" />
        <PhoneField value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
      </div>
      <Field label="House number and street" value={form.line1} onChange={set('line1')} required maxLength={200} autoComplete="address-line1" />
      <Field label="Area or landmark (optional)" value={form.line2} onChange={set('line2')} maxLength={200} autoComplete="address-line2" />
      <div className="three">
        <Field label="PIN code" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} required pattern="[1-9][0-9]{5}" title="6-digit PIN code" inputMode="numeric" autoComplete="postal-code" />
        <Field label="City" value={form.city} onChange={set('city')} required maxLength={80} autoComplete="address-level2" />
        <Field label="State" as="select" value={form.state} onChange={set('state')} required autoComplete="address-level1">
          <option value="">Choose</option>
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </Field>
      </div>
      <Problem>{error}</Problem>
      <div className="row">
        <button className="btn" disabled={busy}>Save address</button>
        {onCancel && <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}
