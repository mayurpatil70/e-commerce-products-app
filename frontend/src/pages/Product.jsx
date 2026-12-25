import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, photo } from '../api.js'
import Photo from '../components/Photo.jsx'
import { Price, ProductCard, WishButton } from '../components/Cards.jsx'
import { Field, Loaded, Problem, Qty, Stars, Title, useAction, useLoad } from '../components/ui.jsx'
import { lines, rupees, when } from '../format.js'
import { useStore } from '../store.jsx'

export default function Product() {
  const { slug } = useParams()
  const product = useLoad(slug, () => api.get(`/products/${encodeURIComponent(slug)}`))
  return <Loaded from={product}>{(p) => <Detail key={p.id} p={p} reload={product.reload} />}</Loaded>
}

function Detail({ p, reload }) {
  const { addToCart, cart, config, notify, compare, toggleCompare } = useStore()
  const navigate = useNavigate()
  const single = p.variants.length === 1
  const [chosen, setChosen] = useState(single ? p.variants[0].id : null)
  const [qty, setQty] = useState(1)
  const [shown, setShown] = useState(0)
  const [problem, setProblem] = useState('')
  const variant = p.variants.find((v) => v.id === chosen)
  const pictures = [p.imageUrl, ...p.images]

  const add = (then) => {
    if (!variant) return setProblem('Choose a size or option first.')
    const inCart = cart.find((i) => i.variantId === variant.id)?.qty || 0
    if (inCart + qty > Math.min(10, variant.stock)) {
      return setProblem(inCart ? `Your cart already has ${inCart}. You cannot add ${qty} more of this one.` : `Only ${variant.stock} left.`)
    }
    setProblem('')
    addToCart(variant.id, qty)
    notify('Added to cart')
    return then?.()
  }

  return (
    <div className="wrap">
      <p className="crumbs"><Link to="/shop">Shop</Link> / <Link to={`/shop?category=${p.categorySlug}`}>{p.categoryName}</Link></p>
      <div className="product">
        <div className="gallery">
          <Photo key={shown} className="main-pic" src={pictures[shown]} alt={p.name} ratio={1.25} sizes="(max-width: 900px) 100vw, 45vw" max={1440} eager />
          {pictures.length > 1 && (
            <div className="thumbs">
              {pictures.map((url, i) => <button key={url + i} aria-label={`Picture ${i + 1}`} aria-pressed={i === shown} onClick={() => setShown(i)}><img src={photo(url, 160, 1.25)} alt="" /></button>)}
            </div>
          )}
        </div>
        <div className="buy">
          <Title>{p.name}</Title>
          <Stars value={p.rating} count={p.reviewCount} />
          <Price item={p} />
          <p className="muted">Price includes all taxes.</p>
          <p>{p.description}</p>
          {!single && (
            <fieldset>
              <legend>Size or option</legend>
              <div className="chips">
                {p.variants.map((v) => (
                  <button type="button" key={v.id} className="chip" aria-pressed={v.id === chosen} disabled={v.stock === 0} onClick={() => { setChosen(v.id); setQty(1); setProblem('') }}>{v.label}</button>
                ))}
              </div>
            </fieldset>
          )}
          {variant && variant.stock > 0 && variant.stock <= 5 && <p className="low">Only {variant.stock} left</p>}
          {p.inStock ? (
            <>
              <Qty value={qty} max={variant?.stock ?? 10} onChange={setQty} name={p.name} />
              <Problem>{problem}</Problem>
              <div className="row buy-bar">
                <button className="btn" onClick={() => add()}>Add to cart</button>
                <button className="btn dark" onClick={() => add(() => navigate('/cart'))}>Buy now</button>
              </div>
              <WishButton product={p} wide />
            </>
          ) : <><p className="low">Sold out. Save it to your wishlist to find it again.</p><WishButton product={p} wide /></>}
          <p className="row links">
            <button className="link" onClick={() => toggleCompare(p.slug)}>{compare.includes(p.slug) ? 'Remove from compare' : 'Add to compare'}</button>
            {compare.length > 0 && <Link to="/compare">See comparison ({compare.length})</Link>}
            {!single && <Link to="/size-guide">Size guide</Link>}
          </p>
          <ul className="plain">
            <li>{p.price >= config.freeShippingAbove ? 'Free delivery' : `Delivery ${rupees(config.shippingFee)}, free above ${rupees(config.freeShippingAbove)}`}</li>
            <li>Cash on delivery available</li>
            <li>Return or exchange within {config.returnWindowDays} days of delivery</li>
          </ul>
          {p.details && <><h2>Details</h2><ul className="plain">{lines(p.details).map((l) => <li key={l}>{l}</li>)}</ul></>}
        </div>
      </div>
      <Reviews p={p} reload={reload} />
      {p.related.length > 0 && <section><h2>More from {p.categoryName.toLowerCase()}</h2><div className="grid">{p.related.map((r) => <ProductCard key={r.id} product={r} />)}</div></section>}
    </div>
  )
}

function Reviews({ p, reload }) {
  const { user, notify } = useStore()
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [body, setBody] = useState('')
  const { busy, error, run } = useAction()
  const send = (e) => {
    e.preventDefault()
    run(async () => {
      await api.post(`/products/${p.id}/reviews`, { rating, body })
      setOpen(false)
      notify('Review saved')
      reload()
    })
  }
  return (
    <section className="reviews">
      <h2>Reviews</h2>
      {p.reviews.length === 0 && <p>No reviews yet. Buyers can write one after delivery.</p>}
      {p.reviews.map((r, i) => (
        <article key={i}><p><b>{'★'.repeat(r.rating)}</b><span className="muted"> {r.name}, {when(r.createdAt).split(',')[0]}</span></p>{r.body && <p>{r.body}</p>}</article>
      ))}
      {user && !open && <button className="btn ghost" onClick={() => setOpen(true)}>Write a review</button>}
      {open && (
        <form className="form" onSubmit={send}>
          <fieldset>
            <legend>Your rating</legend>
            <div className="chips">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className="chip" aria-pressed={rating === n} aria-label={`${n} out of 5`} onClick={() => setRating(n)}>{n} ★</button>)}</div>
          </fieldset>
          <Field label="What should others know? (optional)" as="textarea" rows={4} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} />
          <Problem>{error}</Problem>
          <button className="btn" disabled={busy || !rating}>Save review</button>
        </form>
      )}
    </section>
  )
}
