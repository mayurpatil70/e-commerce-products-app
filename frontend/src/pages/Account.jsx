import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { api, picture } from '../api.js'
import AddressForm from '../components/AddressForm.jsx'
import { Badge, Empty, Field, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { day, rupees, when } from '../format.js'
import { ThemePicker } from '../components/Theme.jsx'
import { useStore } from '../store.jsx'

export default function Account() {
  const { user, signOut } = useStore()
  const navigate = useNavigate()
  return (
    <div className="wrap">
      <Title>{`Namaste, ${user.name.split(' ')[0]}`}</Title>
      <nav className="tabs" aria-label="Account">
        <NavLink to="/account/orders">Orders</NavLink>
        <NavLink to="/account/bookings">Tour bookings</NavLink>
        <NavLink to="/account/addresses">Addresses</NavLink>
        <NavLink to="/account/profile">Profile</NavLink>
        <button className="link" onClick={() => signOut().then(() => navigate('/'))}>Sign out</button>
      </nav>
      <Outlet />
    </div>
  )
}

export function Orders() {
  const orders = useLoad('orders', () => api.get('/orders'))
  return (
    <Loaded from={orders}>
      {(list) => (list.length === 0 ? <Empty title="No orders yet" to="/shop" action="Start shopping" /> : (
        <ul className="list">
          {list.map((o) => (
            <li key={o.id}>
              <div className="pics">{o.items.slice(0, 3).map((i) => <img key={i.id} src={picture(i.imageUrl)} alt="" width="56" height="70" />)}</div>
              <div>
                <h2><Link to={`/account/orders/${o.orderNo}`}>{o.items[0].name}{o.items.length > 1 && ` and ${o.items.length - 1} more`}</Link></h2>
                <p className="muted">{o.orderNo}, {when(o.createdAt)}</p>
              </div>
              <div className="end"><b>{rupees(o.total)}</b><Badge code={o.status} /></div>
            </li>
          ))}
        </ul>
      ))}
    </Loaded>
  )
}

export function Bookings() {
  const bookings = useLoad('bookings', () => api.get('/bookings'))
  return (
    <Loaded from={bookings}>
      {(list) => (list.length === 0 ? <Empty title="No tour bookings yet" to="/tours" action="See tour packages" /> : (
        <ul className="list">
          {list.map((b) => (
            <li key={b.id}>
              <div className="pics"><img src={picture(b.imageUrl)} alt="" width="100" height="70" /></div>
              <div>
                <h2><Link to={`/account/bookings/${b.bookingNo}`}>{b.title}</Link></h2>
                <p className="muted">{b.bookingNo}, leaves {day(b.departOn)}</p>
              </div>
              <div className="end"><b>{rupees(b.total)}</b><Badge code={b.status} /></div>
            </li>
          ))}
        </ul>
      ))}
    </Loaded>
  )
}

export function Addresses() {
  const { user, notify } = useStore()
  const addresses = useLoad('addresses', () => api.get('/addresses'))
  const [editing, setEditing] = useState(null)
  const done = () => {
    setEditing(null)
    addresses.reload()
  }
  const remove = (id) => api.delete(`/addresses/${id}`).then(done, (e) => notify(e.message, true))
  return (
    <Loaded from={addresses}>
      {(list) => (
        <div className="narrow">
          {list.map((a) => (editing === a.id ? <AddressForm key={a.id} address={a} onSaved={done} onCancel={() => setEditing(null)} /> : (
            <div key={a.id} className="option">
              <span><b>{a.name}</b>, {a.phone}<br />{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} {a.pincode}<br />
                <button className="link" onClick={() => setEditing(a.id)}>Edit</button> <button className="link" onClick={() => remove(a.id)}>Remove</button></span>
            </div>
          )))}
          {editing === 'new' ? <AddressForm defaults={user} onSaved={done} onCancel={() => setEditing(null)} /> : <button className="btn" onClick={() => setEditing('new')}>Add address</button>}
        </div>
      )}
    </Loaded>
  )
}

export function Profile() {
  const { user, notify } = useStore()
  const [form, setForm] = useState({ current: '', next: '' })
  const { busy, error, run } = useAction()
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      await api.post('/auth/password', form)
      setForm({ current: '', next: '' })
      notify('Password changed. Other devices are signed out.')
    })
  }
  return (
    <div className="narrow">
      <p><b>{user.name}</b><br />{user.email}<br />{user.phone}</p>
      <h2>Appearance</h2>
      <ThemePicker />
      <h2>Change password</h2>
      <form className="form" onSubmit={save}>
        <Field label="Current password" type="password" autoComplete="current-password" required maxLength={100} value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} />
        <Field label="New password" hint="8 characters or more" type="password" autoComplete="new-password" required minLength={8} maxLength={100} value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} />
        <Problem>{error}</Problem>
        <button className="btn" disabled={busy}>Change password</button>
      </form>
    </div>
  )
}
