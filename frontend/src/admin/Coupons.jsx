import { useState } from 'react'
import { api } from '../api.js'
import { Empty, Field, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { day, rupees } from '../format.js'
import { useStore } from '../store.jsx'
import { ConfirmButton, Table, toNumber } from './parts.jsx'

const BLANK = { code: '', kind: 'PERCENT', value: '', minOrder: 0, maxDiscount: '', usageLimit: '', oncePerCustomer: true, active: true, showOnSite: true, expiresOn: '', isNew: true }

export default function Coupons() {
  const { notify } = useStore()
  const coupons = useLoad('coupons', () => api.get('/admin/coupons'))
  const [form, setForm] = useState(null)
  const { busy, error, run } = useAction()
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      await api.put('/admin/coupons', {
        code: form.code, kind: form.kind, value: toNumber(form.value), minOrder: toNumber(form.minOrder),
        maxDiscount: form.kind === 'PERCENT' ? toNumber(form.maxDiscount ?? '') : null, usageLimit: toNumber(form.usageLimit ?? ''),
        oncePerCustomer: form.oncePerCustomer, active: form.active, showOnSite: form.showOnSite, expiresOn: form.expiresOn || null,
      })
      setForm(null)
      notify('Coupon saved')
      coupons.reload()
    })
  }
  const remove = (code) => run(async () => {
    await api.delete(`/admin/coupons/${code}`)
    notify('Coupon deleted')
    coupons.reload()
  })
  return (
    <>
      <div className="head"><Title>Coupons</Title><button className="btn" onClick={() => setForm(BLANK)}>Add coupon</button></div>
      {form && (
        <form className="form panel" onSubmit={save}>
          <div className="three">
            <Field label="Code" required readOnly={!form.isNew} pattern="[A-Z0-9]{3,20}" title="3 to 20 capital letters or numbers" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} />
            <Field label="Type" as="select" value={form.kind} onChange={set('kind')}><option value="PERCENT">Percent off</option><option value="FLAT">Rupees off</option></Field>
            <Field label={form.kind === 'PERCENT' ? 'Percent' : 'Rupees'} type="number" min={1} max={form.kind === 'PERCENT' ? 90 : undefined} step={1} required value={form.value} onChange={set('value')} />
          </div>
          <div className="three">
            <Field label="Minimum order" type="number" min={0} step={1} required value={form.minOrder} onChange={set('minOrder')} />
            {form.kind === 'PERCENT' && <Field label="Maximum discount (optional)" type="number" min={1} step={1} value={form.maxDiscount ?? ''} onChange={set('maxDiscount')} />}
            <Field label="Total uses allowed (optional)" type="number" min={1} step={1} value={form.usageLimit ?? ''} onChange={set('usageLimit')} />
            <Field label="Last day (optional)" type="date" value={form.expiresOn ?? ''} onChange={set('expiresOn')} />
          </div>
          <label className="check"><input type="checkbox" checked={form.oncePerCustomer} onChange={(e) => setForm({ ...form, oncePerCustomer: e.target.checked })} />Each customer can use it once</label>
          <label className="check"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />Coupon is on</label>
          <label className="check"><input type="checkbox" checked={form.showOnSite} onChange={(e) => setForm({ ...form, showOnSite: e.target.checked })} />Show on the Offers page</label>
          <div className="row"><button className="btn" disabled={busy}>Save coupon</button><button type="button" className="btn ghost" onClick={() => setForm(null)}>Close</button></div>
        </form>
      )}
      <Problem>{error}</Problem>
      <Loaded from={coupons}>
        {(list) => (list.length === 0 ? <Empty title="No coupons yet" /> : (
          <Table head={['Code', 'Discount', 'Minimum order', 'Used', 'Last day', '']}>
            {list.map((c) => (
              <tr key={c.code}>
                <td><b>{c.code}</b> {!c.active && <span className="badge">Off</span>} {!c.showOnSite && <span className="badge">Private</span>}</td>
                <td>{c.kind === 'PERCENT' ? `${c.value}%${c.maxDiscount ? `, up to ${rupees(c.maxDiscount)}` : ''}` : rupees(c.value)}</td>
                <td>{rupees(c.minOrder)}</td><td>{c.usedCount}{c.usageLimit && ` of ${c.usageLimit}`}</td><td>{c.expiresOn ? day(c.expiresOn) : 'No end date'}</td>
                <td><div className="row"><button className="link" onClick={() => setForm(c)}>Edit</button><ConfirmButton question="Delete?" onConfirm={() => remove(c.code)}>Delete</ConfirmButton></div></td>
              </tr>
            ))}
          </Table>
        ))}
      </Loaded>
    </>
  )
}
