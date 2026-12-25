import { api } from '../api.js'
import { ProductCard } from '../components/Cards.jsx'
import { Empty, Loaded, Title, useLoad } from '../components/ui.jsx'
import { day, rupees } from '../format.js'
import { useStore } from '../store.jsx'

export default function Offers() {
  const { coupon, setCoupon, notify } = useStore()
  const coupons = useLoad('offers', () => api.get('/offers'))
  const deals = useLoad('deals', () => api.get('/products?onSale=true&inStock=true&sort=discount'))
  const use = (code) => {
    setCoupon(code)
    notify(`${code} will be used in your cart`)
  }
  return (
    <div className="wrap">
      <Title>Offers</Title>
      <Loaded from={coupons}>
        {(list) => list.length > 0 && (
          <section>
            <h2>Coupons</h2>
            <div className="tiles">
              {list.map((c) => (
                <article key={c.code} className="tile ticket">
                  <h3>{c.kind === 'PERCENT' ? `${c.value}% off` : `${rupees(c.value)} off`}</h3>
                  <p>{c.minOrder > 0 ? `On orders of ${rupees(c.minOrder)} or more.` : 'On any order.'}{c.maxDiscount && ` Saves up to ${rupees(c.maxDiscount)}.`}{c.oncePerCustomer && ' One use per customer.'}{c.expiresOn && ` Last day ${day(c.expiresOn)}.`}</p>
                  <p className="row"><b className="code">{c.code}</b>{coupon === c.code ? <span className="good">In your cart</span> : <button className="btn small" onClick={() => use(c.code)}>Use coupon</button>}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </Loaded>
      <section>
        <h2>Biggest discounts</h2>
        <Loaded from={deals}>
          {(d) => (d.items.length === 0 ? <Empty title="No discounts today" to="/shop" action="See all products" /> : <div className="grid">{d.items.slice(0, 12).map((p) => <ProductCard key={p.id} product={p} />)}</div>)}
        </Loaded>
      </section>
    </div>
  )
}
