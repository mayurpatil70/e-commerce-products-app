import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api, picture } from '../api.js'
import { Empty, Loaded, Qty, Title, useLoad } from '../components/ui.jsx'
import { rupees } from '../format.js'
import { useStore } from '../store.jsx'

export function Totals({ quote }) {
  return (
    <dl className="totals">
      <div><dt>Items</dt><dd>{rupees(quote.subtotal)}</dd></div>
      {quote.discount > 0 && <div className="good"><dt>Coupon {quote.couponCode}</dt><dd>−{rupees(quote.discount)}</dd></div>}
      <div><dt>Delivery</dt><dd>{quote.shipping ? rupees(quote.shipping) : 'Free'}</dd></div>
      <div className="sum"><dt>Total</dt><dd>{rupees(quote.total)}</dd></div>
    </dl>
  )
}

export function CouponBox({ quote, onApply }) {
  const [code, setCode] = useState('')
  if (quote.couponCode) return <p className="row">Coupon {quote.couponCode} applied <button className="link" onClick={() => onApply('')}>Remove</button></p>
  return (
    <form className="coupon" onSubmit={(e) => { e.preventDefault(); onApply(code.trim().toUpperCase()) }}>
      <label htmlFor="coupon">Coupon code</label>
      <div className="join"><input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} maxLength={20} autoCapitalize="characters" /><button className="btn ghost" disabled={!code.trim()}>Apply</button></div>
      {quote.couponError && <p className="problem" role="alert">{quote.couponError}</p>}
    </form>
  )
}

export default function Cart() {
  const { cart, setQty, user, coupon, setCoupon } = useStore()
  const navigate = useNavigate()
  const key = JSON.stringify([cart, coupon, user?.id])
  const quote = useLoad(key, () => api.post('/cart/quote', { items: cart, couponCode: coupon || null }))
  if (cart.length === 0) {
    return <div className="wrap"><Title>Cart</Title><Empty title="Your cart is empty" to="/shop" action="Start shopping">Things you add will wait for you here.</Empty></div>
  }
  // Keep the last answer on screen while new totals load, so the page does not jump.
  const shown = quote.error ? quote : { ...quote, data: quote.data || quote.stale }
  return (
    <div className="wrap">
      <Title>Cart</Title>
      <Loaded from={shown}>
        {(q) => {
          const rows = cart.map((i) => ({ ...i, line: q.lines.find((l) => l.variantId === i.variantId) }))
          const blocked = rows.some((r) => r.line && !r.line.available) || rows.some((r) => !r.line)
          return (
            <div className="split">
              <ul className="cart">
                {rows.map(({ variantId, qty, line }) => (line ? (
                  <li key={variantId}>
                    <img src={picture(line.imageUrl)} alt="" width="96" height="120" />
                    <div>
                      <h2><Link to={`/product/${line.slug}`}>{line.name}</Link></h2>
                      {line.variantLabel !== 'Standard' && <p className="muted">{line.variantLabel}</p>}
                      {!line.available && <p className="problem">{line.stock === 0 ? 'Sold out. Remove it to continue.' : `Only ${line.stock} left. Lower the quantity to continue.`}</p>}
                      <div className="row">
                        {line.stock > 0 && <Qty value={qty} max={line.stock} onChange={(n) => setQty(variantId, n)} name={line.name} />}
                        <button className="link" onClick={() => setQty(variantId, 0)}>Remove</button>
                      </div>
                    </div>
                    <p className="line-total">{rupees(line.price * qty)}</p>
                  </li>
                ) : (
                  <li key={variantId}><div><p>This item is no longer sold.</p><button className="link" onClick={() => setQty(variantId, 0)}>Remove</button></div></li>
                )))}
              </ul>
              <aside className="summary">
                <CouponBox quote={q} onApply={setCoupon} />
                <Totals quote={q} />
                {q.savings + q.discount > 0 && <p className="good">You save {rupees(q.savings + q.discount)} on this order.</p>}
                {q.shipping > 0 && <p className="muted">Add items worth {rupees(q.freeShippingAbove - q.subtotal + q.discount)} more for free delivery.</p>}
                <button className="btn full" disabled={blocked || !quote.data} onClick={() => navigate('/checkout')}>Go to checkout</button>
              </aside>
            </div>
          )
        }}
      </Loaded>
    </div>
  )
}
