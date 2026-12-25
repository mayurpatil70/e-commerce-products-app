import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { api } from '../api.js'
import Photo from '../components/Photo.jsx'
import { Badge, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { day, label, nights, rupees } from '../format.js'
import { pay } from '../payment.js'
import { useStore } from '../store.jsx'

export default function Booking() {
  const { no } = useParams()
  const location = useLocation()
  const { user, notify } = useStore()
  const booking = useLoad(no, () => api.get(`/bookings/${no}`))
  const [asking, setAsking] = useState(false)
  const { busy, error, run } = useAction()
  const cancel = () => run(async () => {
    await api.post(`/bookings/${no}/cancel`)
    setAsking(false)
    notify('Booking cancelled')
    booking.reload()
  })
  const payNow = () => run(async () => {
    if (await pay(no, user.email)) notify('Payment received')
    booking.reload()
  })
  return (
    <div className="wrap">
      <Loaded from={booking}>
        {(b) => (
          <>
            {location.state?.justBooked && b.status === 'REQUESTED' && <p className="thanks" role="status">Your seats are held. We will call {b.contactPhone} to confirm.</p>}
            {location.state?.justBooked && b.status === 'CONFIRMED' && <p className="thanks" role="status">Your tour is confirmed.</p>}
            <Title>{b.title}</Title>
            <p className="row"><Badge code={b.status} /><span className="muted">Booking {b.bookingNo}</span></p>
            <Problem>{error}</Problem>
            {b.status === 'PENDING_PAYMENT' && <p className="notice">We are holding your seats for 30 minutes. <button className="btn" disabled={busy} onClick={payNow}>Pay {rupees(b.total)}</button></p>}
            {b.paymentStatus === 'REFUND_DUE' && <p className="notice">Your refund is being worked out under the <Link to="/policies/tours">tour cancellation policy</Link>.</p>}
            <div className="split">
              <div>
                <Photo className="banner" src={b.imageUrl} ratio={0.42} sizes="(max-width: 900px) 100vw, 65vw" />
                <h2>Travellers</h2>
                <ul>{b.travellers.map((t, i) => <li key={i}>{t.name}, {t.age}</li>)}</ul>
                {b.notes && <><h2>Your note</h2><p>{b.notes}</p></>}
                {b.canCancel && (asking
                  ? <p className="notice">Cancel this booking and give up your seats? <span className="row"><button className="btn" disabled={busy} onClick={cancel}>Cancel booking</button><button className="btn ghost" onClick={() => setAsking(false)}>Keep booking</button></span></p>
                  : <button className="link" onClick={() => setAsking(true)}>Cancel booking</button>)}
              </div>
              <aside className="summary">
                <h2>Trip</h2>
                <p>Leaves {day(b.departOn)} from {b.startCity}<br />{nights(b.days)}<br /><Link to={`/tours/${b.slug}`}>See the day plan</Link></p>
                <h2>Contact person</h2>
                <p>{b.contactName}, {b.contactPhone}</p>
                <h2>Payment</h2>
                <p><b>{rupees(b.total)}</b><br />{label(b.paymentMethod)}, {label(b.paymentStatus).toLowerCase()}</p>
              </aside>
            </div>
          </>
        )}
      </Loaded>
    </div>
  )
}
