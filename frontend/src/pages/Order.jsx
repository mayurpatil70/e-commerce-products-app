import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { api, picture } from '../api.js'
import { Badge, Field, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { label, rupees, when } from '../format.js'
import { pay } from '../payment.js'
import { useStore } from '../store.jsx'

export function Timeline({ events }) {
  return <ol className="timeline">{events.map((e, i) => <li key={i}><b>{label(e.status)}</b> <span className="muted">{when(e.createdAt)}</span>{e.note && <p>{e.note}</p>}</li>)}</ol>
}

export default function Order() {
  const { no } = useParams()
  const location = useLocation()
  const { user, notify } = useStore()
  const order = useLoad(no, () => api.get(`/orders/${no}`))
  const { busy, error, run } = useAction()
  const [asking, setAsking] = useState(false)

  const cancel = () => run(async () => {
    await api.post(`/orders/${no}/cancel`)
    setAsking(false)
    notify('Order cancelled')
    order.reload()
  })
  const payNow = () => run(async () => {
    if (await pay(no, user.email)) notify('Payment received')
    order.reload()
  })

  return (
    <div className="wrap">
      <Loaded from={order}>
        {(o) => (
          <>
            {location.state?.justPlaced && o.status === 'PLACED' && <p className="thanks" role="status">Thank you. Your order is placed.</p>}
            <Title>{`Order ${o.orderNo}`}</Title>
            <p className="row"><Badge code={o.status} /><span className="muted">{when(o.createdAt)}</span></p>
            <Problem>{error}</Problem>
            {o.status === 'PENDING_PAYMENT' && <p className="notice">We are holding these items for 30 minutes. <button className="btn" disabled={busy} onClick={payNow}>Pay {rupees(o.total)}</button></p>}
            {o.paymentStatus === 'REFUND_DUE' && <p className="notice">We owe you a refund of {rupees(o.total)}. It goes back to the way you paid.</p>}
            <div className="split">
              <div>
                <ul className="cart">
                  {o.items.map((i) => (
                    <li key={i.id}>
                      <img src={picture(i.imageUrl)} alt="" width="96" height="120" />
                      <div>
                        <h2><Link to={`/product/${i.slug}`}>{i.name}</Link></h2>
                        <p className="muted">{i.variantLabel !== 'Standard' && `${i.variantLabel}, `}{i.qty} × {rupees(i.price)}</p>
                        {i.returnStatus ? <p>{label(i.returnKind)} <Badge code={i.returnStatus} /></p> : o.canReturn && <ReturnForm item={i} onDone={order.reload} />}
                      </div>
                      <p className="line-total">{rupees(i.price * i.qty)}</p>
                    </li>
                  ))}
                </ul>
                {o.canCancel && (asking
                  ? <p className="notice">Cancel this order? <span className="row"><button className="btn" disabled={busy} onClick={cancel}>Cancel order</button><button className="btn ghost" onClick={() => setAsking(false)}>Keep order</button></span></p>
                  : <button className="link" onClick={() => setAsking(true)}>Cancel order</button>)}
              </div>
              <aside className="summary">
                <h2>Progress</h2>
                <Timeline events={o.events} />
                {o.trackingNo && <p>{o.courier} tracking number: <b>{o.trackingNo}</b></p>}
                <h2>Delivering to</h2>
                <p><b>{o.shipName}</b>, {o.shipPhone}<br />{o.shipAddress}</p>
                <h2>Payment</h2>
                <p>{label(o.paymentMethod)}. {o.paymentStatus === 'PENDING' && o.paymentMethod === 'COD' ? o.status === 'CANCELLED' ? 'Nothing to pay.' : `Pay ${rupees(o.total)} on delivery.` : `${label(o.paymentStatus)}.`}</p>
                <dl className="totals">
                  <div><dt>Items</dt><dd>{rupees(o.subtotal)}</dd></div>
                  {o.discount > 0 && <div><dt>Coupon {o.couponCode}</dt><dd>−{rupees(o.discount)}</dd></div>}
                  <div><dt>Delivery</dt><dd>{o.shipping ? rupees(o.shipping) : 'Free'}</dd></div>
                  <div className="sum"><dt>Total</dt><dd>{rupees(o.total)}</dd></div>
                </dl>
              </aside>
            </div>
          </>
        )}
      </Loaded>
    </div>
  )
}

function ReturnForm({ item, onDone }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ kind: 'RETURN', reason: '', qty: item.qty, exchangeVariantId: '' })
  const { busy, error, run } = useAction()
  const product = useLoad(open ? item.slug : 'closed', () => (open ? api.get(`/products/${item.slug}`).catch(() => ({ variants: [] })) : Promise.resolve({ variants: [] })))
  const choices = product.data?.variants.filter((v) => v.stock > 0 && v.id !== item.variantId) || []
  if (!open) return <button className="link" onClick={() => setOpen(true)}>Return or exchange</button>
  const send = (e) => {
    e.preventDefault()
    run(async () => {
      await api.post(`/order-items/${item.id}/return`, { ...form, exchangeVariantId: form.kind === 'EXCHANGE' ? Number(form.exchangeVariantId) : null })
      onDone()
    })
  }
  return (
    <form className="form" onSubmit={send}>
      <Field label="What would you like?" as="select" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
        <option value="RETURN">Return and refund</option>
        {choices.length > 0 && <option value="EXCHANGE">Exchange for another size</option>}
      </Field>
      {form.kind === 'EXCHANGE' && (
        <Field label="New size or option" as="select" required value={form.exchangeVariantId} onChange={(e) => setForm({ ...form, exchangeVariantId: e.target.value })}>
          <option value="">Choose</option>
          {choices.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
        </Field>
      )}
      {item.qty > 1 && (
        <Field label="How many?" as="select" value={form.qty} onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })}>
          {Array.from({ length: item.qty }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
        </Field>
      )}
      <Field label="Reason" as="textarea" rows={3} required maxLength={500} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
      <Problem>{error}</Problem>
      <div className="row"><button className="btn" disabled={busy}>Send request</button><button type="button" className="btn ghost" onClick={() => setOpen(false)}>Close</button></div>
    </form>
  )
}
