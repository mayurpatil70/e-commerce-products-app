import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { api, newId, picture } from '../api.js'
import AddressForm from '../components/AddressForm.jsx'
import { Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { rupees } from '../format.js'
import { pay } from '../payment.js'
import { useStore } from '../store.jsx'
import { CouponBox, Totals } from './Cart.jsx'

export default function Checkout() {
  const { cart, coupon, setCoupon, user, config, clearCart, notify } = useStore()
  const navigate = useNavigate()
  const [requestId] = useState(newId)
  const [picked, setPicked] = useState(null)
  const [adding, setAdding] = useState(false)
  const [method, setMethod] = useState('COD')
  const [placed, setPlaced] = useState(false)
  const { busy, error, run } = useAction()
  const addresses = useLoad('addresses', () => api.get('/addresses'))
  const quote = useLoad(JSON.stringify([cart, coupon]), () => api.post('/cart/quote', { items: cart, couponCode: coupon || null }))

  if (cart.length === 0 && !placed) return <Navigate to="/cart" replace />

  const place = (addressId, q) => run(async () => {
    try {
      const { orderNo } = await api.post('/orders', { requestId, items: cart, addressId, paymentMethod: method, couponCode: q.couponCode, expectedTotal: q.total })
      setPlaced(true)
      clearCart()
      if (method === 'ONLINE') {
        // The order is saved either way, so a payment problem is shown on the order page, where they can retry.
        await pay(orderNo, user.email).then((ok) => notify(ok ? 'Payment received' : 'Payment not finished. You can pay from this page.', !ok), (e) => notify(e.message, true))
      }
      navigate(`/account/orders/${orderNo}`, { replace: true, state: { justPlaced: true } })
    } catch (e) {
      quote.reload()
      throw e
    }
  })

  return (
    <div className="wrap">
      <Title>Checkout</Title>
      <Loaded from={addresses}>
        {(list) => {
          const addressId = picked ?? list[0]?.id
          const showForm = adding || list.length === 0
          return (
            <div className="split">
              <div>
                <section>
                  <h2>Deliver to</h2>
                  {!showForm && list.map((a) => (
                    <label key={a.id} className="option">
                      <input type="radio" name="address" checked={a.id === addressId} onChange={() => setPicked(a.id)} />
                      <span><b>{a.name}</b>, {a.phone}<br />{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} {a.pincode}</span>
                    </label>
                  ))}
                  {showForm
                    ? <AddressForm defaults={user} onCancel={list.length ? () => setAdding(false) : null} onSaved={(id) => { setPicked(id); setAdding(false); addresses.reload() }} />
                    : <button className="link" onClick={() => setAdding(true)}>Add another address</button>}
                </section>
                <section>
                  <h2>Pay by</h2>
                  <label className="option"><input type="radio" name="pay" checked={method === 'COD'} onChange={() => setMethod('COD')} /><span><b>Cash on delivery</b><br />Pay when the parcel arrives.</span></label>
                  {config.onlinePayment && <label className="option"><input type="radio" name="pay" checked={method === 'ONLINE'} onChange={() => setMethod('ONLINE')} /><span><b>UPI, card or net banking</b><br />Pay now through Razorpay.</span></label>}
                </section>
              </div>
              <aside className="summary">
                <Loaded from={quote}>
                  {(q) => (
                    <>
                      <ul className="mini">{q.lines.map((l) => <li key={l.variantId}><img src={picture(l.imageUrl)} alt="" width="48" height="60" /><span>{l.name}{l.variantLabel !== 'Standard' && `, ${l.variantLabel}`} × {l.qty}{!l.available && <b className="problem"> Not enough stock</b>}</span></li>)}</ul>
                      <CouponBox quote={q} onApply={setCoupon} />
                      <Totals quote={q} />
                      <Problem>{error}</Problem>
                      <button className="btn full" disabled={busy || showForm || !addressId || q.lines.length === 0 || q.lines.some((l) => !l.available)} onClick={() => place(addressId, q)}>
                        {busy ? 'Placing order' : method === 'COD' ? 'Place order' : `Pay ${rupees(q.total)}`}
                      </button>
                      {showForm && <p className="muted">Save the delivery address to continue.</p>}
                    </>
                  )}
                </Loaded>
              </aside>
            </div>
          )
        }}
      </Loaded>
    </div>
  )
}
