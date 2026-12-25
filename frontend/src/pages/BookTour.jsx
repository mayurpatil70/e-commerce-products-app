import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { api, newId } from '../api.js'
import { Empty, Field, Loaded, PhoneField, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { day, rupees } from '../format.js'
import { pay } from '../payment.js'
import { useStore } from '../store.jsx'

const CHILD_UNDER = 12

export default function BookTour() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const tour = useLoad(slug, () => api.get(`/tours/${encodeURIComponent(slug)}`))
  return (
    <div className="wrap">
      <Loaded from={tour}>
        {(t) => {
          const departure = t.departures.find((d) => String(d.id) === params.get('departure') && d.seatsLeft > 0)
          return departure ? <Form t={t} departure={departure} reload={tour.reload} /> : <Empty title="Choose a departure date first" to={`/tours/${slug}`} action="See the dates" />
        }}
      </Loaded>
    </div>
  )
}

function Form({ t, departure, reload }) {
  const { user, config, notify } = useStore()
  const navigate = useNavigate()
  const [requestId] = useState(newId)
  const [travellers, setTravellers] = useState([{ id: 1, name: user.name, age: '' }])
  const [contact, setContact] = useState({ name: user.name, phone: user.phone, notes: '' })
  const [method, setMethod] = useState('LATER')
  const { busy, error, run } = useAction()
  const change = (id, values) => setTravellers(travellers.map((p) => (p.id === id ? { ...p, ...values } : p)))
  const children = travellers.filter((p) => p.age !== '' && Number(p.age) < CHILD_UNDER).length
  const adults = travellers.length - children
  const total = adults * t.price + children * t.childPrice

  const send = (e) => {
    e.preventDefault()
    run(async () => {
      try {
        const { bookingNo } = await api.post('/bookings', {
          requestId, departureId: departure.id, travellers: travellers.map((p) => ({ name: p.name, age: Number(p.age) })),
          contactName: contact.name, contactPhone: contact.phone, notes: contact.notes, paymentMethod: method, expectedTotal: total,
        })
        if (method === 'ONLINE') {
          await pay(bookingNo, user.email).then((ok) => notify(ok ? 'Payment received' : 'Payment not finished. You can pay from this page.', !ok), (x) => notify(x.message, true))
        }
        navigate(`/account/bookings/${bookingNo}`, { replace: true, state: { justBooked: true } })
      } catch (problem) {
        if (problem.status === 409) reload()
        throw problem
      }
    })
  }

  return (
    <>
      <p className="crumbs"><Link to={`/tours/${t.slug}`}>{t.title}</Link></p>
      <Title>Book your seats</Title>
      <form className="split" onSubmit={send}>
        <div>
          <section>
            <h2>Who is travelling?</h2>
            {travellers.map((p, i) => (
              <div key={p.id} className="traveller">
                <Field label={`Traveller ${i + 1}, name as on ID`} required maxLength={100} value={p.name} onChange={(e) => change(p.id, { name: e.target.value })} />
                <Field label="Age" type="number" inputMode="numeric" required min={0} max={120} step={1} value={p.age} onChange={(e) => change(p.id, { age: e.target.value })} />
                {travellers.length > 1 && <button type="button" className="link" aria-label={`Remove traveller ${i + 1}`} onClick={() => setTravellers(travellers.filter((x) => x.id !== p.id))}>Remove</button>}
              </div>
            ))}
            {travellers.length < Math.min(20, departure.seatsLeft) && <button type="button" className="btn ghost" onClick={() => setTravellers([...travellers, { id: Math.max(...travellers.map((x) => x.id)) + 1, name: '', age: '' }])}>Add traveller</button>}
          </section>
          <section className="form">
            <h2>Contact person</h2>
            <div className="two">
              <Field label="Name" required maxLength={100} value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
              <PhoneField value={contact.phone} onChange={(phone) => setContact({ ...contact, phone })} />
            </div>
            <Field label="Anything we should know? (optional)" hint="Food, medical needs, pick-up point" as="textarea" rows={3} maxLength={500} value={contact.notes} onChange={(e) => setContact({ ...contact, notes: e.target.value })} />
          </section>
          <section>
            <h2>Payment</h2>
            <label className="option"><input type="radio" name="pay" checked={method === 'LATER'} onChange={() => setMethod('LATER')} /><span><b>Pay after we confirm</b><br />We hold your seats and call you to confirm and collect payment.</span></label>
            {config.onlinePayment && <label className="option"><input type="radio" name="pay" checked={method === 'ONLINE'} onChange={() => setMethod('ONLINE')} /><span><b>Pay now by UPI, card or net banking</b><br />Your booking is confirmed at once.</span></label>}
          </section>
        </div>
        <aside className="summary">
          <h2>{t.title}</h2>
          <p>Leaves {day(departure.departOn)} from {t.startCity}<br /><span className="muted">{departure.seatsLeft} seats left</span></p>
          <dl className="totals">
            {adults > 0 && <div><dt>{adults} {adults === 1 ? 'adult' : 'adults'} × {rupees(t.price)}</dt><dd>{rupees(adults * t.price)}</dd></div>}
            {children > 0 && <div><dt>{children} {children === 1 ? 'child' : 'children'} × {rupees(t.childPrice)}</dt><dd>{rupees(children * t.childPrice)}</dd></div>}
            <div className="sum"><dt>Total</dt><dd>{rupees(total)}</dd></div>
          </dl>
          <Problem>{error}</Problem>
          <button className="btn full" disabled={busy}>{method === 'ONLINE' ? `Pay ${rupees(total)}` : 'Request booking'}</button>
          <p className="muted">By booking you accept the <Link to="/policies/tours">tour cancellation policy</Link>.</p>
        </aside>
      </form>
    </>
  )
}
