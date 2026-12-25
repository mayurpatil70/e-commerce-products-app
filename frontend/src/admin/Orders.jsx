import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { api, picture, query } from '../api.js'
import { Badge, Empty, Field, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { label, rupees, when } from '../format.js'
import { Timeline } from '../pages/Order.jsx'
import { useStore } from '../store.jsx'
import { ConfirmButton, Table } from './parts.jsx'

const STATUSES = ['PLACED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'PENDING_PAYMENT']

export function Orders() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const q = params.get('q') || ''
  const key = query({ status, q })
  const orders = useLoad(key, () => api.get(`/admin/orders${key}`))
  return (
    <>
      <Title>Orders</Title>
      <form className="row" key={q} onSubmit={(e) => { e.preventDefault(); setParams(new URLSearchParams(query({ status, q: new FormData(e.currentTarget).get('q').trim() }))) }}>
        <input name="q" type="search" defaultValue={q} aria-label="Search orders" placeholder="Order number, name or phone" />
        <button className="btn">Search</button>
        <select aria-label="Status" value={status} onChange={(e) => setParams(new URLSearchParams(query({ status: e.target.value, q })))}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      </form>
      <Loaded from={orders}>
        {(list) => (list.length === 0 ? <Empty title="No orders here" /> : (
          <Table head={['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status']}>
            {list.map((o) => (
              <tr key={o.orderNo}>
                <td><Link to={`/admin/orders/${o.orderNo}`}>{o.orderNo}</Link><br /><small>{when(o.createdAt)}</small></td>
                <td>{o.shipName}<br /><small>{o.shipPhone}</small></td>
                <td>{o.itemCount}</td><td>{rupees(o.total)}</td>
                <td>{label(o.paymentMethod)}<br /><Badge code={o.paymentStatus} /></td>
                <td><Badge code={o.status} /></td>
              </tr>
            ))}
          </Table>
        ))}
      </Loaded>
    </>
  )
}

const ACTIONS = { PACKED: 'Mark as packed', SHIPPED: 'Mark as shipped', OUT_FOR_DELIVERY: 'Mark as out for delivery', DELIVERED: 'Mark as delivered' }

export function OrderDetail() {
  const { no } = useParams()
  const { notify } = useStore()
  const order = useLoad(no, () => api.get(`/admin/orders/${no}`))
  const [form, setForm] = useState({ note: '', courier: '', trackingNo: '' })
  const { busy, error, run } = useAction()
  const move = (status) => run(async () => {
    await api.post(`/admin/orders/${no}/status`, { status, ...form })
    setForm({ note: '', courier: '', trackingNo: '' })
    notify(`Order is now ${label(status).toLowerCase()}`)
    order.reload()
  })
  const refunded = () => run(async () => {
    await api.post(`/admin/orders/${no}/refunded`)
    notify('Marked as refunded')
    order.reload()
  })
  return (
    <Loaded from={order}>
      {(o) => {
        const next = Object.keys(ACTIONS).filter((s) => o.nextStatuses.includes(s))
        return (
          <>
            <Title>{o.orderNo}</Title>
            <p className="row"><Badge code={o.status} /><span className="muted">{when(o.createdAt)}</span></p>
            <Problem>{error}</Problem>
            <div className="split">
              <div>
                <ul className="cart">
                  {o.items.map((i) => (
                    <li key={i.id}><img src={picture(i.imageUrl)} alt="" width="64" height="80" /><div><h2>{i.name}</h2><p className="muted">{i.variantLabel}, {i.qty} × {rupees(i.price)}</p></div><p className="line-total">{rupees(i.price * i.qty)}</p></li>
                  ))}
                </ul>
                {o.nextStatuses.length > 0 && (
                  <section className="form">
                    <h2>Update this order</h2>
                    {o.nextStatuses.includes('SHIPPED') && (
                      <div className="two">
                        <Field label="Courier" maxLength={80} value={form.courier} onChange={(e) => setForm({ ...form, courier: e.target.value })} />
                        <Field label="Tracking number" maxLength={80} value={form.trackingNo} onChange={(e) => setForm({ ...form, trackingNo: e.target.value })} />
                      </div>
                    )}
                    <Field label="Note for the customer (optional)" maxLength={300} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
                    <div className="row">
                      {next.map((s, i) => <button key={s} className={`btn ${i ? 'ghost' : ''}`} disabled={busy} onClick={() => move(s)}>{ACTIONS[s]}</button>)}
                      {o.nextStatuses.includes('CANCELLED') && <ConfirmButton question="Cancel and put the stock back?" onConfirm={() => move('CANCELLED')}>Cancel order</ConfirmButton>}
                    </div>
                  </section>
                )}
              </div>
              <aside className="summary">
                <h2>Customer</h2>
                <p><b>{o.shipName}</b>, <a href={`tel:+91${o.shipPhone}`}>{o.shipPhone}</a><br />{o.shipAddress}<br />{o.customerEmail}</p>
                <h2>Payment</h2>
                <p>{label(o.paymentMethod)} <Badge code={o.paymentStatus} /></p>
                {o.razorpayPaymentId && <p>Razorpay payment {o.razorpayPaymentId}</p>}
                {o.paymentStatus === 'REFUND_DUE' && <><p>Send the refund from your Razorpay dashboard first, then mark it here.</p><button className="btn ghost" disabled={busy} onClick={refunded}>Mark as refunded</button></>}
                <dl className="totals">
                  <div><dt>Items</dt><dd>{rupees(o.subtotal)}</dd></div>
                  {o.discount > 0 && <div><dt>{o.couponCode}</dt><dd>−{rupees(o.discount)}</dd></div>}
                  <div><dt>Delivery</dt><dd>{rupees(o.shipping)}</dd></div>
                  <div className="sum"><dt>Total</dt><dd>{rupees(o.total)}</dd></div>
                </dl>
                <h2>History</h2>
                <Timeline events={o.events} />
                {o.trackingNo && <p>{o.courier} {o.trackingNo}</p>}
              </aside>
            </div>
          </>
        )
      }}
    </Loaded>
  )
}

export function Returns() {
  const { notify } = useStore()
  const returns = useLoad('returns', () => api.get('/admin/returns'))
  const { busy, error, run } = useAction()
  const move = (id, status) => run(async () => {
    await api.post(`/admin/returns/${id}/status`, { status })
    notify(`Request ${label(status).toLowerCase()}`)
    returns.reload()
  })
  return (
    <>
      <Title>Returns and exchanges</Title>
      <p className="muted">Approve a request, collect the item, then complete it. Completing puts the item back in stock. Send refunds yourself from Razorpay or by UPI.</p>
      <Problem>{error}</Problem>
      <Loaded from={returns}>
        {(list) => (list.length === 0 ? <Empty title="No return requests" /> : (
          <Table head={['Item', 'Customer', 'Request', 'Reason', 'Status', '']}>
            {list.map((r) => (
              <tr key={r.id}>
                <td>{r.name}, {r.variantLabel}<br /><Link to={`/admin/orders/${r.orderNo}`}>{r.orderNo}</Link></td>
                <td>{r.shipName}<br /><small>{r.shipPhone}</small></td>
                <td>{r.kind === 'EXCHANGE' ? `Exchange ${r.qty} for ${r.exchangeLabel}` : `Return ${r.qty}, refund ${rupees(r.refundAmount)}`}</td>
                <td className="long">{r.reason}</td>
                <td><Badge code={r.status} /></td>
                <td>
                  {r.status === 'REQUESTED' && <div className="row"><button className="btn small" disabled={busy} onClick={() => move(r.id, 'APPROVED')}>Approve</button><button className="btn small ghost" disabled={busy} onClick={() => move(r.id, 'REJECTED')}>Reject</button></div>}
                  {r.status === 'APPROVED' && <button className="btn small" disabled={busy} onClick={() => move(r.id, 'COMPLETED')}>Complete</button>}
                </td>
              </tr>
            ))}
          </Table>
        ))}
      </Loaded>
    </>
  )
}
