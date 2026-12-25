import { Link, useParams, useSearchParams } from 'react-router'
import { api, query } from '../api.js'
import { Badge, Empty, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { day, label, rupees, when } from '../format.js'
import { useStore } from '../store.jsx'
import { ConfirmButton, Table } from './parts.jsx'

export function Bookings() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || ''
  const key = query({ status })
  const bookings = useLoad(key, () => api.get(`/admin/bookings${key}`))
  return (
    <>
      <Title>Tour bookings</Title>
      <select aria-label="Status" value={status} onChange={(e) => setParams(new URLSearchParams(query({ status: e.target.value })))}>
        <option value="">All statuses</option>
        {['REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'PENDING_PAYMENT'].map((s) => <option key={s} value={s}>{label(s)}</option>)}
      </select>
      <Loaded from={bookings}>
        {(list) => (list.length === 0 ? <Empty title="No bookings here" /> : (
          <Table head={['Booking', 'Tour', 'Contact', 'People', 'Total', 'Payment', 'Status']}>
            {list.map((b) => (
              <tr key={b.id}>
                <td><Link to={`/admin/bookings/${b.bookingNo}`}>{b.bookingNo}</Link><br /><small>{when(b.createdAt)}</small></td>
                <td>{b.title}<br /><small>Leaves {day(b.departOn)}</small></td>
                <td>{b.contactName}<br /><small>{b.contactPhone}</small></td>
                <td>{b.adults + b.children}</td><td>{rupees(b.total)}</td>
                <td><Badge code={b.paymentStatus} /></td><td><Badge code={b.status} /></td>
              </tr>
            ))}
          </Table>
        ))}
      </Loaded>
    </>
  )
}

export function BookingDetail() {
  const { no } = useParams()
  const { notify } = useStore()
  const booking = useLoad(no, () => api.get(`/admin/bookings/${no}`))
  const { busy, error, run } = useAction()
  const act = (path, body, message) => run(async () => {
    await api.post(`/admin/bookings/${no}/${path}`, body)
    notify(message)
    booking.reload()
  })
  return (
    <Loaded from={booking}>
      {(b) => (
        <>
          <Title>{b.bookingNo}</Title>
          <p className="row"><Badge code={b.status} /><Badge code={b.paymentStatus} /></p>
          <Problem>{error}</Problem>
          <div className="split even">
            <section>
              <h2>{b.title}</h2>
              <p>Leaves {day(b.departOn)} from {b.startCity}<br />{b.adults} adults, {b.children} children<br /><b>{rupees(b.total)}</b>, {label(b.paymentMethod).toLowerCase()}</p>
              <div className="row">
                {b.nextStatuses.includes('CONFIRMED') && <button className="btn" disabled={busy} onClick={() => act('status', { status: 'CONFIRMED' }, 'Booking confirmed')}>Confirm booking</button>}
                {b.nextStatuses.includes('COMPLETED') && <button className="btn ghost" disabled={busy} onClick={() => act('status', { status: 'COMPLETED' }, 'Trip completed')}>Mark trip as completed</button>}
                {b.paymentStatus === 'PENDING' && ['REQUESTED', 'CONFIRMED', 'COMPLETED'].includes(b.status) && <button className="btn ghost" disabled={busy} onClick={() => act('payment', { paymentStatus: 'PAID' }, 'Marked as paid')}>Mark as paid</button>}
                {b.paymentStatus === 'REFUND_DUE' && <button className="btn ghost" disabled={busy} onClick={() => act('payment', { paymentStatus: 'REFUNDED' }, 'Marked as refunded')}>Mark as refunded</button>}
                {b.nextStatuses.includes('CANCELLED') && <ConfirmButton question="Cancel and release the seats?" onConfirm={() => act('status', { status: 'CANCELLED' }, 'Booking cancelled')}>Cancel booking</ConfirmButton>}
              </div>
              {b.razorpayPaymentId && <p>Razorpay payment {b.razorpayPaymentId}</p>}
            </section>
            <section>
              <h2>Contact</h2>
              <p>{b.contactName}, <a href={`tel:+91${b.contactPhone}`}>{b.contactPhone}</a><br />{b.customerEmail}</p>
              {b.notes && <><h2>Note</h2><p>{b.notes}</p></>}
              <h2>Travellers</h2>
              <ul>{b.travellers.map((t, i) => <li key={i}>{t.name}, {t.age}</li>)}</ul>
            </section>
          </div>
        </>
      )}
    </Loaded>
  )
}
