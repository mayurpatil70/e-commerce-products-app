import { Link, useLocation, useNavigate } from 'react-router'
import { day, nights, off, rupees } from '../format.js'
import { useStore } from '../store.jsx'
import Photo from './Photo.jsx'
import { Icon, Stars } from './ui.jsx'

export function Price({ item, note, plain }) {
  return (
    <p className="price">
      <strong>{rupees(item.price)}</strong>
      {item.mrp > item.price && <><s aria-label={`MRP ${rupees(item.mrp)}`}>{rupees(item.mrp)}</s>{!plain && <> <span className="off">{off(item)}% off</span></>}</>}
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
  const { config } = useStore()
  return (
    <article className="card">
      <div className="card-pic">
        <Photo src={product.imageUrl} ratio={1.25} sizes="(max-width: 640px) 48vw, (max-width: 1200px) 30vw, 280px" max={960} />
        <WishButton product={product} />
        {product.inStock && product.mrp > product.price && <span className="deal">{off(product)}% off</span>}
        {!product.inStock && <span className="sold">Sold out</span>}
      </div>
      <h3><Link to={`/product/${product.slug}`}>{product.name}</Link></h3>
      <Price item={product} plain />
      {product.inStock && product.price >= config.freeShippingAbove && <p className="ship">Free delivery</p>}
      <Stars value={product.rating} count={product.reviewCount} />
    </article>
  )
}

export function TourCard({ tour }) {
  return (
    <article className="tour">
      <Photo src={tour.imageUrl} ratio={0.72} sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 460px" max={1440} />
      <div>
        <h3><Link to={`/tours/${tour.slug}`}>{tour.title}</Link></h3>
        <p>{nights(tour.days)} from {tour.startCity}</p>
        <Price item={tour} note="per adult" />
        <p className="muted">{tour.nextDeparture ? `Next departure ${day(tour.nextDeparture)}` : 'New dates coming soon'}</p>
      </div>
    </article>
  )
}
