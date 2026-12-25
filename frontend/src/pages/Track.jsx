import { useState } from 'react'
import { api } from '../api.js'
import { Badge, Field, PhoneField, Problem, Title, useAction } from '../components/ui.jsx'
import { Timeline } from './Order.jsx'

export default function Track() {
  const [form, setForm] = useState({ orderNo: '', phone: '' })
  const [order, setOrder] = useState(null)
  const { busy, error, run } = useAction()
  const send = (e) => {
    e.preventDefault()
    run(async () => {
      setOrder(null)
      setOrder(await api.post('/track', form))
    })
  }
  return (
    <div className="wrap narrow">
      <Title>Track your order</Title>
      <form className="form" onSubmit={send}>
        <Field label="Order number" placeholder="HW261225-7K4MPQ" required maxLength={24} value={form.orderNo} onChange={(e) => setForm({ ...form, orderNo: e.target.value })} />
        <PhoneField label="Mobile number on the order" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
        <Problem>{error}</Problem>
        <button className="btn" disabled={busy}>Track order</button>
      </form>
      {order && (
        <section aria-live="polite">
          <h2>{order.orderNo}</h2>
          <p><Badge code={order.status} /></p>
          <Timeline events={order.events} />
          {order.trackingNo && <p>{order.courier} tracking number: <b>{order.trackingNo}</b></p>}
        </section>
      )}
    </div>
  )
}
