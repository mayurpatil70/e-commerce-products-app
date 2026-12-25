import { useRef } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { rupees } from '../format.js'
import { ProductCard } from './Cards.jsx'
import Photo from './Photo.jsx'
import { Icon, Loaded, useLoad } from './ui.jsx'

/** One row of products that scrolls sideways. find is a product search, for example "category=women". */
export function Shelf({ title, find, to = `/shop?${find}` }) {
  const row = useRef(null)
  const products = useLoad(find, () => api.get(`/products?${find}&inStock=true`))
  const move = (way) => row.current?.scrollBy({ left: way * row.current.clientWidth * 0.8, behavior: 'smooth' })
  return (
    <section className="wrap">
      <div className="head">
        <h2>{title}</h2>
        <div className="row">
          <Link to={to}>View all</Link>
          <span className="arrows">
            <button type="button" className="round flip" aria-label={`${title}, scroll back`} onClick={() => move(-1)}><Icon name="next" /></button>
            <button type="button" className="round" aria-label={`${title}, scroll on`} onClick={() => move(1)}><Icon name="next" /></button>
          </span>
        </div>
      </div>
      <Loaded from={products}>
        {(d) => <div className="shelf" ref={row}>{d.items.slice(0, 12).map((p) => <ProductCard key={p.id} product={p} />)}</div>}
      </Loaded>
    </section>
  )
}

/** A card with four products from one search. It hides itself when the shop has fewer than four. */
export function QuadCard({ title, find }) {
  const products = useLoad(find, () => api.get(`/products?${find}&inStock=true`))
  if (products.data && products.data.items.length < 4) return null
  const items = products.data?.items.slice(0, 4) || []
  return (
    <article className="quad">
      <h3>{title}</h3>
      <div className="quad-pics">
        {items.map((p) => (
          <Link key={p.id} to={`/product/${p.slug}`}>
            <Photo src={p.imageUrl} ratio={1.15} sizes="(max-width: 620px) 45vw, (max-width: 1180px) 23vw, 160px" max={720} />
            <span>{p.name}</span>
            <b>{rupees(p.price)}</b>
          </Link>
        ))}
      </div>
      <Link className="see" to={`/shop?${find}`}>See all</Link>
    </article>
  )
}
