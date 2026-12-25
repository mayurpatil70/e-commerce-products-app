import { useSearchParams } from 'react-router'
import { api, query } from '../api.js'
import { ProductCard } from '../components/Cards.jsx'
import { Empty, Loaded, Title, useLoad } from '../components/ui.jsx'
import { MOMENTS, WOMEN_TYPES } from '../site.js'
import { useStore } from '../store.jsx'

const SORTS = [['new', 'Newest'], ['popular', 'Most bought'], ['price-low', 'Price, low to high'], ['price-high', 'Price, high to low'], ['discount', 'Biggest discount']]
const PRICES = [['', '', 'Any price'], ['', '999', 'Under ₹1,000'], ['1000', '1999', '₹1,000 to ₹1,999'], ['2000', '2999', '₹2,000 to ₹2,999'], ['3000', '', '₹3,000 and above']]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { categories } = useStore()
  const get = (key) => params.get(key) || ''
  const filters = Object.fromEntries(['category', 'moment', 'q', 'size', 'min', 'max', 'inStock', 'onSale', 'sort', 'page'].map((k) => [k, get(k)]))
  const key = query(filters)
  const result = useLoad(key, () => api.get(`/products${key}`))
  const sizes = useLoad(filters.category || 'all', () => api.get(`/sizes${query({ category: filters.category })}`))

  const set = (changes) => {
    const next = { ...filters, page: '', ...changes }
    setParams(new URLSearchParams(query(next)), { preventScrollReset: true })
  }
  const category = categories.find((c) => c.slug === filters.category)
  const moment = MOMENTS.find((m) => m.id === filters.moment)
  const type = filters.category === 'women' && WOMEN_TYPES.find((t) => t.q === filters.q)
  const title = type ? type.label : filters.q ? `Results for "${filters.q}"` : category?.name || moment?.label || 'All products'
  const active = ['category', 'moment', 'size', 'min', 'max', 'inStock', 'onSale'].filter((k) => filters[k]).length
  const goTo = (page) => {
    set({ page: page === 1 ? '' : String(page) })
    window.scrollTo(0, 0)
  }

  return (
    <div className="wrap shop">
      <div className="head">
        <Title>{title}</Title>
        <label className="sort">Sort by{' '}
          <select value={filters.sort || 'new'} onChange={(e) => set({ sort: e.target.value === 'new' ? '' : e.target.value })}>
            {SORTS.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
          </select>
        </label>
      </div>
      {filters.category === 'women' && (
        <div className="chips types">
          {WOMEN_TYPES.filter((t) => t.q).map((t) => <button type="button" key={t.q} className="chip" aria-pressed={filters.q === t.q} onClick={() => set({ q: filters.q === t.q ? '' : t.q })}>{t.label}</button>)}
        </div>
      )}
      <details className="filters" open={window.innerWidth > 900 || undefined}>
        <summary>Filters{active > 0 && ` (${active})`}</summary>
        <div className="filter-body">
          <label className="field">Department
            <select value={filters.category} onChange={(e) => set({ category: e.target.value, size: '' })}>
              <option value="">All departments</option>
              {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label className="field">Occasion
            <select value={filters.moment} onChange={(e) => set({ moment: e.target.value })}>
              <option value="">Any occasion</option>
              {MOMENTS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>Price</legend>
            {PRICES.map(([min, max, text]) => (
              <label key={text} className="check"><input type="radio" name="price" checked={filters.min === min && filters.max === max} onChange={() => set({ min, max })} />{text}</label>
            ))}
          </fieldset>
          {filters.category && sizes.data?.length > 0 && (
            <fieldset>
              <legend>Size or option</legend>
              <div className="chips">
                {sizes.data.map((s) => <button type="button" key={s} className="chip" aria-pressed={filters.size === s} onClick={() => set({ size: filters.size === s ? '' : s })}>{s}</button>)}
              </div>
            </fieldset>
          )}
          <label className="check"><input type="checkbox" checked={filters.inStock === 'true'} onChange={(e) => set({ inStock: e.target.checked ? 'true' : '' })} />Hide sold out</label>
          <label className="check"><input type="checkbox" checked={filters.onSale === 'true'} onChange={(e) => set({ onSale: e.target.checked ? 'true' : '' })} />On discount</label>
          {active > 0 && <button type="button" className="link" onClick={() => setParams(new URLSearchParams(query({ q: filters.q, sort: filters.sort })))}>Clear filters</button>}
        </div>
      </details>
      <div className="results">
        <Loaded from={result}>
          {(d) => (d.total === 0
            ? <Empty title="Nothing matches these filters" to="/shop" action="See all products">Try a shorter search or remove a filter.</Empty>
            : (
              <>
                <p className="muted" role="status">{d.total} {d.total === 1 ? 'product' : 'products'}</p>
                <div className="grid">{d.items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
                {d.pages > 1 && (
                  <nav className="pages" aria-label="Pages">
                    <button className="btn ghost" disabled={d.page <= 1} onClick={() => goTo(d.page - 1)}>Previous</button>
                    <span>Page {d.page} of {d.pages}</span>
                    <button className="btn ghost" disabled={d.page >= d.pages} onClick={() => goTo(d.page + 1)}>Next</button>
                  </nav>
                )}
              </>
            ))}
        </Loaded>
      </div>
    </div>
  )
}
