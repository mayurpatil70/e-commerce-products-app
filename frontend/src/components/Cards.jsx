import { Link, useLocation, useNavigate } from 'react-router'
import { picture } from '../api.js'
import { day, nights, off, rupees } from '../format.js'
import { useStore } from '../store.jsx'
import { Icon, Stars } from './ui.jsx'

export function Price({ item, note }) {
  return (
    <p className="price">
      <strong>{rupees(item.price)}</strong>
      {item.mrp > item.price && <><s aria-label={`MRP ${rupees(item.mrp)}`}>{rupees(item.mrp)}</s> <span className="off">{off(item)}% off</span></>}
      {note && <span className="muted"> {note}</span>}
    </p>
  )
}

export function WishButton({ product, wide }) {
  const { user, wishlist, toggleWish, notify } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const saved = wishlist.includes(product.id)
  const click = () => {
    if (!user) navigate('/login', { state: { from: location.pathname + location.search } })
    else toggleWish(product.id).catch((e) => notify(e.message, true))
  }
  return (
    <button type="button" className={wide ? 'btn ghost' : 'wish'} aria-pressed={saved} aria-label={wide ? undefined : `Save ${product.name} to wishlist`} onClick={click}>
      <Icon name="heart" filled={saved} />{wide && (saved ? 'Saved' : 'Save')}
    </button>
  )
}

export function ProductCard({ product }) {
  return (
    <article className="card">
      <div className="card-pic">
        <img src={picture(product.imageUrl)} alt="" loading="lazy" width="600" height="750" />
        <WishButton product={product} />
        {!product.inStock && <span className="sold">Sold out</span>}
      </div>
      <h3><Link to={`/product/${product.slug}`}>{product.name}</Link></h3>
      <Price item={product} />
      <Stars value={product.rating} count={product.reviewCount} />
    </article>
  )
}

export function TourCard({ tour, big }) {
  return (
    <article className={`tour ${big ? 'big' : ''}`}>
      <img src={picture(tour.imageUrl)} alt="" loading="lazy" width="1000" height="700" />
      <div>
        <h3><Link to={`/tours/${tour.slug}`}>{tour.title}</Link></h3>
        <p>{nights(tour.days)} from {tour.startCity}</p>
        <Price item={tour} note="per adult" />
        <p className="muted">{tour.nextDeparture ? `Next departure ${day(tour.nextDeparture)}` : 'New dates coming soon'}</p>
      </div>
    </article>
  )
}
