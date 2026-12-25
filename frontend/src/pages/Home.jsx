import { useEffect } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { ProductCard, TourCard } from '../components/Cards.jsx'
import { Loaded, useLoad } from '../components/ui.jsx'
import { MOMENTS, SITE } from '../site.js'
import { useStore } from '../store.jsx'

export default function Home() {
  const { config } = useStore()
  const products = useLoad('home', () => api.get('/products?inStock=true'))
  const small = useLoad('small', () => api.get('/products?max=999&inStock=true&sort=popular'))
  const tours = useLoad('home', () => api.get('/tours'))
  useEffect(() => {
    document.title = `${SITE.name}: shop and tour packages`
  }, [])
  return (
    <>
      <div className="wrap hero-wrap">
      <section className="hero">
        <div className="hero-text">
          <h1><span>Shop the bazaar.</span> <span>Travel the country.</span></h1>
          <p>Kurtas, diyas and trolley bags on one side. Houseboats, forts and snow on the other. One cart, one account.</p>
          <div className="row">
            <Link className="btn" to="/shop">Shop now</Link>
            <Link className="btn dark" to="/tours">See tour packages</Link>
          </div>
        </div>
        <img className="lorry" src="/art/lorry.svg" alt="A painted Indian goods lorry loaded with a suitcase, a parcel and a backpack" width="900" height="560" />
      </section>
      <nav className="shortcuts" aria-label="Popular pages">
        {[['/offers', 'Offers', 'Coupons and the biggest discounts'], ['/gift-finder', 'Gift finder', 'Ideas by person and budget'], ['/travel-guide', 'When to go where', 'Pick a month, get a place'], ['/size-guide', 'Size guide', 'Inches or centimetres']].map(([to, title, text]) => <Link key={to} to={to} className="tile"><b>{title}</b><span>{text}</span></Link>)}
      </nav>
      </div>

      <section className="wrap">
        <h2>What is it for?</h2>
        <div className="moments">
          {MOMENTS.map((m) => (
            <Link key={m.id} to={`/shop?moment=${m.id}`} className="moment">
              <img src={`/art/${m.art}.svg`} alt="" width="600" height="750" />
              <span>{m.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap">
        <div className="head"><h2>New in</h2><Link to="/shop">See all products</Link></div>
        <Loaded from={products}>{(d) => <div className="grid">{d.items.slice(0, 10).map((p) => <ProductCard key={p.id} product={p} />)}</div>}</Loaded>
      </section>

      <section className="wrap">
          <div className="head"><h2>Leaving soon</h2><Link to="/tours">See all tours</Link></div>
          <Loaded from={tours}>
            {(list) => <div className="tour-feature">{list.slice(0, 3).map((t, i) => <TourCard key={t.id} tour={t} big={i === 0} />)}</div>}
          </Loaded>
          <p className="plan">Want your own dates and your own people? <Link to="/plan-a-trip">Plan a private trip</Link></p>
      </section>

      <section className="wrap">
        <div className="head"><h2>Under ₹1,000</h2><Link to="/shop?max=999">See all under ₹1,000</Link></div>
        <Loaded from={small}>{(d) => <div className="grid">{d.items.slice(0, 5).map((p) => <ProductCard key={p.id} product={p} />)}</div>}</Loaded>
      </section>

      <section className="wrap facts">
        <div><h3>Pay on delivery</h3><p>Pay cash when the parcel reaches your door.</p></div>
        <div><h3>{config.returnWindowDays}-day returns</h3><p>Wrong size or changed your mind? Ask for a return or exchange from your account.</p></div>
        <div><h3>Small groups</h3><p>Every tour shows its live seat count, so you know how full it is before you book.</p></div>
      </section>
    </>
  )
}
