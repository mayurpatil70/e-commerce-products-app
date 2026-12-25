import { Link } from 'react-router'
import { api, picture } from '../api.js'
import { Empty, Loaded, Title, useLoad } from '../components/ui.jsx'
import { lines, off, rupees } from '../format.js'
import { useStore } from '../store.jsx'

const parse = (details) => Object.fromEntries(lines(details).map((l) => l.split(/:\s*(.*)/s)).filter(([k, v]) => k && v))

export default function Compare() {
  const { compare, toggleCompare } = useStore()
  const key = compare.join()
  // A product that was removed from the shop should not break the whole table.
  const products = useLoad(key || 'none', () => Promise.all(compare.map((slug) => api.get(`/products/${encodeURIComponent(slug)}`).catch((e) => {
    if (e.status === 404) return { slug, gone: true }
    throw e
  }))))
  return (
    <div className="wrap">
      <Title>Compare products</Title>
      {compare.length === 0 ? <Empty title="Nothing to compare yet" to="/shop" action="Choose products">Open a product and press Add to compare. You can line up 4 at a time.</Empty> : (
        <Loaded from={products}>
          {(list) => {
            const items = list.map((p) => (p.gone ? p : { ...p, facts: parse(p.details) }))
            const facts = [...new Set(items.flatMap((p) => Object.keys(p.facts || {})))]
            const cell = (p, value) => <td key={p.slug}>{p.gone ? '' : value}</td>
            return (
              <div className="table surface compare" style={{ '--cols': items.length }}>
                <table>
                  <thead>
                    <tr>
                      <td />
                      {items.map((p) => (
                        <th key={p.slug} scope="col">
                          {p.gone ? <span>No longer sold</span> : <><img src={picture(p.imageUrl)} alt="" width="120" height="150" /><Link to={`/product/${p.slug}`}>{p.name}</Link></>}
                          <button className="link" onClick={() => toggleCompare(p.slug)}>Remove</button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr><th scope="row">Price</th>{items.map((p) => cell(p, <b>{p.price && rupees(p.price)}</b>))}</tr>
                    <tr><th scope="row">Discount</th>{items.map((p) => cell(p, p.mrp > p.price ? `${off(p)}%` : 'None'))}</tr>
                    <tr><th scope="row">Rating</th>{items.map((p) => cell(p, p.reviewCount ? `${p.rating} ★ (${p.reviewCount})` : 'No reviews yet'))}</tr>
                    <tr><th scope="row">In stock</th>{items.map((p) => cell(p, p.inStock ? p.variants?.filter((v) => v.stock > 0).map((v) => (v.label === 'Standard' ? 'Yes' : v.label)).join(', ') : 'Sold out'))}</tr>
                    {facts.map((f) => <tr key={f}><th scope="row">{f}</th>{items.map((p) => cell(p, p.facts?.[f] || 'Not given'))}</tr>)}
                  </tbody>
                </table>
              </div>
            )
          }}
        </Loaded>
      )}
    </div>
  )
}
