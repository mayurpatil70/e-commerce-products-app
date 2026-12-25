import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, picture } from '../api.js'
import { Field, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { nights, rupees } from '../format.js'
import { THEMES } from '../site.js'
import { useStore } from '../store.jsx'
import { ConfirmButton, PicturePicker, Table, toNumber } from './parts.jsx'

export function Tours() {
  const tours = useLoad('tours', () => api.get('/admin/tours'))
  return (
    <>
      <div className="head"><Title>Tours</Title><Link className="btn" to="/admin/tours/new">Add tour</Link></div>
      <Loaded from={tours}>
        {(list) => (
          <Table head={['', 'Tour', 'Length', 'Adult price', 'Coming departures', 'Bookings', '']}>
            {list.map((t) => (
              <tr key={t.id}>
                <td><img src={picture(t.imageUrl)} alt="" width="64" height="45" /></td>
                <td><Link to={`/admin/tours/${t.id}`}>{t.title}</Link></td>
                <td>{nights(t.days)}</td><td>{rupees(t.price)}</td><td>{t.upcoming}</td><td>{t.bookingCount}</td>
                <td>{!t.active && <span className="badge">Hidden</span>}</td>
              </tr>
            ))}
          </Table>
        )}
      </Loaded>
    </>
  )
}

const BLANK = { title: '', destination: '', theme: 'hills', startCity: '', mrp: '', price: '', childPrice: '', imageUrl: '', summary: '', inclusions: '', exclusions: '', active: true, days: [{ title: '', description: '' }], departures: [] }

export function TourForm() {
  const { id } = useParams()
  const tour = useLoad(id, () => (id === 'new' ? Promise.resolve(BLANK) : api.get(`/admin/tours/${id}`)))
  return <Loaded from={tour}>{(t) => <Form key={id} id={id} tour={t} />}</Loaded>
}

const withKeys = (list) => list.map((item, key) => ({ ...item, key }))
const nextKey = (list) => Math.max(-1, ...list.map((x) => x.key)) + 1

function Form({ id, tour }) {
  const isNew = id === 'new'
  const { notify } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({ ...tour, days: withKeys(tour.days), departures: withKeys(tour.departures) })
  const { busy, error, run } = useAction()
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const change = (list, key, values) => setForm({ ...form, [list]: form[list].map((x) => (x.key === key ? { ...x, ...values } : x)) })
  const drop = (list, key) => setForm({ ...form, [list]: form[list].filter((x) => x.key !== key) })
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const body = {
        ...form, mrp: toNumber(form.mrp), price: toNumber(form.price), childPrice: toNumber(form.childPrice),
        days: form.days.map(({ title, description }) => ({ title, description })),
        departures: form.departures.map((d) => ({ departOn: d.departOn, seatsTotal: toNumber(d.seatsTotal) })),
      }
      await (isNew ? api.post('/admin/tours', body) : api.put(`/admin/tours/${id}`, body))
      notify('Tour saved')
      navigate('/admin/tours')
    })
  }
  const remove = () => run(async () => {
    await api.delete(`/admin/tours/${id}`)
    notify('Tour deleted')
    navigate('/admin/tours')
  })
  return (
    <form className="form wide" onSubmit={save}>
      <Title>{isNew ? 'Add tour' : form.title || 'Tour'}</Title>
      <Field label="Tour title" required maxLength={160} value={form.title} onChange={set('title')} />
      <div className="three">
        <Field label="Destination" required maxLength={80} value={form.destination} onChange={set('destination')} />
        <Field label="Starts from" required maxLength={80} value={form.startCity} onChange={set('startCity')} />
        <Field label="Theme" as="select" value={form.theme} onChange={set('theme')}>{THEMES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</Field>
      </div>
      <div className="three">
        <Field label="Full price in rupees" type="number" min={1} step={1} required value={form.mrp} onChange={set('mrp')} />
        <Field label="Adult price in rupees" type="number" min={1} max={form.mrp || undefined} step={1} required value={form.price} onChange={set('price')} />
        <Field label="Child price in rupees" hint="Under 12 years" type="number" min={0} step={1} required value={form.childPrice} onChange={set('childPrice')} />
      </div>
      <PicturePicker label="Picture" value={form.imageUrl} onChange={(imageUrl) => setForm((f) => ({ ...f, imageUrl }))} />
      <Field label="Summary" as="textarea" rows={3} maxLength={5000} value={form.summary} onChange={set('summary')} />
      <div className="two">
        <Field label="Included, one per line" as="textarea" rows={6} maxLength={3000} value={form.inclusions} onChange={set('inclusions')} />
        <Field label="Not included, one per line" as="textarea" rows={6} maxLength={3000} value={form.exclusions} onChange={set('exclusions')} />
      </div>
      <fieldset>
        <legend>Day plan</legend>
        {form.days.map((d, i) => (
          <div key={d.key} className="day-edit">
            <Field label={`Day ${i + 1} title`} required maxLength={160} value={d.title} onChange={(e) => change('days', d.key, { title: e.target.value })} />
            <Field label="What happens" as="textarea" rows={2} maxLength={2000} value={d.description} onChange={(e) => change('days', d.key, { description: e.target.value })} />
            {form.days.length > 1 && <button type="button" className="link" onClick={() => drop('days', d.key)}>Remove day {i + 1}</button>}
          </div>
        ))}
        <button type="button" className="btn ghost" onClick={() => setForm({ ...form, days: [...form.days, { key: nextKey(form.days), title: '', description: '' }] })}>Add day</button>
      </fieldset>
      <fieldset>
        <legend>Departures</legend>
        {form.departures.map((d) => (
          <div key={d.key} className="variant">
            <Field label="Date" type="date" required value={d.departOn} onChange={(e) => change('departures', d.key, { departOn: e.target.value })} />
            <Field label="Seats" type="number" min={Math.max(1, d.seatsBooked || 0)} step={1} required value={d.seatsTotal} hint={d.seatsBooked ? `${d.seatsBooked} booked` : undefined} onChange={(e) => change('departures', d.key, { seatsTotal: e.target.value })} />
            <button type="button" className="link" onClick={() => drop('departures', d.key)}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn ghost" onClick={() => setForm({ ...form, departures: [...form.departures, { key: nextKey(form.departures), departOn: '', seatsTotal: 20 }] })}>Add departure</button>
      </fieldset>
      <label className="check"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />Show on the website</label>
      <Problem>{error}</Problem>
      <div className="row">
        <button className="btn" disabled={busy}>Save tour</button>
        <Link className="btn ghost" to="/admin/tours">Close</Link>
        {!isNew && <ConfirmButton question="Delete for good?" onConfirm={remove}>Delete tour</ConfirmButton>}
      </div>
    </form>
  )
}
