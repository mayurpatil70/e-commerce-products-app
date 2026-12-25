import { Link } from 'react-router'
import { api } from '../api.js'
import { Loaded, Title, useLoad } from '../components/ui.jsx'
import { day, rupees } from '../format.js'
import { Table } from './parts.jsx'

export default function Dashboard() {
  const data = useLoad('dashboard', () => api.get('/admin/dashboard'))
  return (
    <>
      <Title>Today</Title>
      <Loaded from={data}>
        {(d) => {
          const todo = [
            [d.ordersToPack, 'Orders to pack', '/admin/orders?status=PLACED'],
            [d.bookingsToConfirm, 'Tours to confirm', '/admin/bookings?status=REQUESTED'],
            [d.returnsToCheck, 'Returns to check', '/admin/returns'],
            [d.enquiriesToAnswer, 'Enquiries to answer', '/admin/enquiries'],
            [d.refundsDue, 'Refunds to send', '/admin/orders?status=CANCELLED'],
          ].filter(([n]) => n > 0)
          return (
            <>
              {todo.length === 0 ? <p className="thanks">Nothing is waiting for you.</p>
                : <ul className="todo">{todo.map(([n, text, to]) => <li key={text}><Link to={to}><b>{n}</b> {text}</Link></li>)}</ul>}
              <p className="muted">Customers: {d.customers}. Newsletter subscribers: {d.subscribers}.</p>
              <div className="split even">
                <section>
                  <h2>Last 14 days</h2>
                  <Table head={['Day', 'Shop', 'Tours']}>
                    {[...d.days].reverse().map((x) => <tr key={x.day}><td>{day(x.day)}</td><td>{rupees(x.shop)}</td><td>{rupees(x.tours)}</td></tr>)}
                  </Table>
                </section>
                <section>
                  <h2>Running low</h2>
                  {d.lowStock.length === 0 ? <p>Every size has more than 5 in stock.</p> : (
                    <Table head={['Product', 'Size', 'Left']}>
                      {d.lowStock.map((s) => <tr key={s.id + s.label}><td><Link to={`/admin/products/${s.id}`}>{s.name}</Link></td><td>{s.label}</td><td>{s.stock}</td></tr>)}
                    </Table>
                  )}
                </section>
              </div>
            </>
          )
        }}
      </Loaded>
    </>
  )
}
