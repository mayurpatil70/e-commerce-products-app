import { Link, useSearchParams } from 'react-router'
import { api, query } from '../api.js'
import { TourCard } from '../components/Cards.jsx'
import { Shelf } from '../components/Shelf.jsx'
import { Empty, Loaded, Title, useLoad } from '../components/ui.jsx'
import { THEMES } from '../site.js'

export default function Tours() {
  const [params, setParams] = useSearchParams()
  const filters = Object.fromEntries(['q', 'theme', 'maxDays', 'maxPrice', 'sort'].map((k) => [k, params.get(k) || '']))
  const key = query(filters)
  const tours = useLoad(key, () => api.get(`/tours${key}`))
  const set = (changes) => setParams(new URLSearchParams(query({ ...filters, ...changes })), { preventScrollReset: true })
  return (
    <>
      <div className="wrap">
        <Title>Tour packages</Title>
        <form className="tour-search" key={filters.q} onSubmit={(e) => { e.preventDefault(); set({ q: new FormData(e.currentTarget).get('q').trim() }) }}>
          <label className="field">Where to?<input name="q" type="search" defaultValue={filters.q} placeholder="Goa, Ladakh, from Pune" maxLength={80} /></label>
          <label className="field">How long?
            <select value={filters.maxDays} onChange={(e) => set({ maxDays: e.target.value })}>
              <option value="">Any length</option><option value="3">Up to 3 days</option><option value="5">Up to 5 days</option><option value="7">Up to 7 days</option>
            </select>
          </label>
          <label className="field">Budget per adult
            <select value={filters.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })}>
              <option value="">Any budget</option><option value="10000">Up to ₹10,000</option><option value="20000">Up to ₹20,000</option><option value="30000">Up to ₹30,000</option>
            </select>
          </label>
          <label className="field">Sort by
            <select value={filters.sort} onChange={(e) => set({ sort: e.target.value })}>
              <option value="">Leaving soonest</option><option value="price-low">Price, low to high</option><option value="price-high">Price, high to low</option><option value="short">Shortest first</option>
            </select>
          </label>
          <button className="btn">Search</button>
        </form>
        <div className="chips">{THEMES.map((t) => <button key={t.id} className="chip" aria-pressed={filters.theme === t.id} onClick={() => set({ theme: filters.theme === t.id ? '' : t.id })}>{t.label}</button>)}</div>
        <Loaded from={tours}>
          {(list) => (list.length === 0
            ? <Empty title="No tours match" to="/plan-a-trip" action="Plan a private trip">Change a filter, or tell us where you want to go.</Empty>
            : <div className="tour-grid">{list.map((t) => <TourCard key={t.id} tour={t} />)}</div>)}
        </Loaded>
        <p className="plan">Travelling with your own group? <Link to="/plan-a-trip">Plan a private trip</Link></p>
      </div>
      <Shelf title="Women's wear for your trip" find="category=women&moment=travel" />
      <Shelf title="Easy cotton styles" find="category=women&moment=everyday" />
    </>
  )
}
