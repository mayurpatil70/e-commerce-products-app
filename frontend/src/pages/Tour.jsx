import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../api.js'
import { Price } from '../components/Cards.jsx'
import Photo from '../components/Photo.jsx'
import { Loaded, Problem, Title, useLoad } from '../components/ui.jsx'
import { day, lines, nights, rupees } from '../format.js'

export default function Tour() {
  const { slug } = useParams()
  const tour = useLoad(slug, () => api.get(`/tours/${encodeURIComponent(slug)}`))
  return <Loaded from={tour}>{(t) => <Detail key={t.id} t={t} />}</Loaded>
}

function Detail({ t }) {
  const navigate = useNavigate()
  const [chosen, setChosen] = useState(null)
  const [problem, setProblem] = useState('')
  return (
    <div className="wrap">
      <p className="crumbs"><Link to="/tours">Tour packages</Link> / {t.destination}</p>
      <Photo className="banner" src={t.imageUrl} ratio={0.42} sizes="100vw" max={1920} eager />
      <div className="split">
        <div>
          <Title>{t.title}</Title>
          <p className="lead">{nights(t.days)}, starting from {t.startCity}</p>
          <p>{t.summary}</p>
          <h2>Day by day</h2>
          <ol className="days">{t.itinerary.map((d) => <li key={d.dayNo}><b>Day {d.dayNo}: {d.title}</b>{d.description && <p>{d.description}</p>}</li>)}</ol>
          <div className="two">
            {t.inclusions && <section><h2>Included</h2><ul>{lines(t.inclusions).map((l) => <li key={l}>{l}</li>)}</ul></section>}
            {t.exclusions && <section><h2>Not included</h2><ul>{lines(t.exclusions).map((l) => <li key={l}>{l}</li>)}</ul></section>}
          </div>
          <p><Link to="/policies/tours">Read the tour cancellation policy</Link></p>
        </div>
        <aside className="summary">
          <Price item={t} note="per adult" />
          <p className="muted">Children under 12: {rupees(t.childPrice)}</p>
          {t.departures.length === 0 ? <><p>New dates are coming soon.</p><Link className="btn full" to="/plan-a-trip" state={{ subject: t.title }}>Ask for a date</Link></> : (
            <>
              <fieldset>
                <legend>Choose a departure</legend>
                {t.departures.map((d) => (
                  <label key={d.id} className="option">
                    <input type="radio" name="departure" disabled={d.seatsLeft === 0} checked={chosen === d.id} onChange={() => { setChosen(d.id); setProblem('') }} />
                    <span><b>{day(d.departOn)}</b><br />{d.seatsLeft === 0 ? 'Full' : `${d.seatsLeft} ${d.seatsLeft === 1 ? 'seat' : 'seats'} left`}</span>
                  </label>
                ))}
              </fieldset>
              <Problem>{problem}</Problem>
              <button className="btn full" onClick={() => (chosen ? navigate(`/tours/${t.slug}/book?departure=${chosen}`) : setProblem('Choose a departure date first.'))}>Book this tour</button>
              <p><Link to="/plan-a-trip" state={{ subject: t.title }}>Ask a question or change the dates</Link></p>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
