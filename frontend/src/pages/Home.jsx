import { useEffect } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { ProductCard, TourCard } from '../components/Cards.jsx'
import Photo from '../components/Photo.jsx'
import { Loaded, useLoad } from '../components/ui.jsx'
import { rupees } from '../format.js'
import { MOMENTS, SITE } from '../site.js'
import { useStore } from '../store.jsx'

const UNSPLASH = 'https://images.unsplash.com/photo-'

export default function Home() {
  const { config, categories } = useStore()
  const products = useLoad('home', () => api.get('/products?inStock=true'))
  const small = useLoad('small', () => api.get('/products?max=999&inStock=true&sort=popular'))
  const tours = useLoad('home', () => api.get('/tours'))
  useEffect(() => {
    document.title = `${SITE.name} | Ethnic wear, home and tour packages`
  }, [])
  return (
    <>
      <section className="hero">
        <Link to="/shop?moment=wedding" className="panel-link">
          <Photo src={`${UNSPLASH}1617627143750-d86bc21e42bb`} alt="Woman in a red and orange silk saree with gold jewellery" ratio={0.95} sizes="(max-width: 900px) 100vw, 60vw" max={1920} eager />
          <div>
            <h1>The wedding edit</h1>
            <p>Sarees, lehengas and sherwanis for every function.</p>
            <span className="btn light">Shop the edit</span>
          </div>
        </Link>
        <Link to="/tours" className="panel-link">
          <Photo src={`${UNSPLASH}1602216056096-3b40cc0c9944`} alt="Houseboat on the Kerala backwaters" ratio={1.3} sizes="(max-width: 900px) 100vw, 40vw" eager />
          <div>
            <h2>Tours across India</h2>
            <p>Small groups, fixed dates, clear prices.</p>
            <span className="btn light">View tours</span>
          </div>
        </Link>
      </section>

      <section className="wrap">
        <h2>Shop by category</h2>
        <div className="tiles-row">
          {categories.map((c) => (
            <Link key={c.id} to={`/shop?category=${c.slug}`} className="pic-link">
              <Photo src={c.imageUrl} ratio={1.2} sizes="(max-width: 900px) 36vw, 14vw" max={720} />
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap">
        <div className="head"><h2>New arrivals</h2><Link to="/shop">View all</Link></div>
        <Loaded from={products}>{(d) => <div className="grid">{d.items.slice(0, 10).map((p) => <ProductCard key={p.id} product={p} />)}</div>}</Loaded>
      </section>

      <section className="wrap">
        <div className="feature">
          <Photo src={`${UNSPLASH}1746372283841-dbb3838f9935`} alt="Embroidered bridal lehenga in an old stone corridor" ratio={0.9} sizes="(max-width: 900px) 100vw, 55vw" />
          <div>
            <h2>Bridal lehengas, made to be worn again</h2>
            <p>Panelled skirts, separate blouses and two dupattas, so the set can be restyled after the wedding.</p>
            <Link className="btn" to="/product/embroidered-bridal-lehenga-set">View the lehenga</Link>
          </div>
        </div>
      </section>

      <section className="wrap">
        <h2>Shop by occasion</h2>
        <div className="tiles-row five">
          {MOMENTS.map((m) => (
            <Link key={m.id} to={`/shop?moment=${m.id}`} className="pic-link">
              <Photo src={m.photo} ratio={1.2} sizes="(max-width: 900px) 36vw, 19vw" max={720} />
              <span>{m.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head"><h2>Upcoming tours</h2><Link to="/tours">View all</Link></div>
          <Loaded from={tours}>{(list) => <div className="tour-grid">{list.slice(0, 3).map((t) => <TourCard key={t.id} tour={t} />)}</div>}</Loaded>
          <p>Travelling with your own group? <Link to="/plan-a-trip">Plan a private trip</Link></p>
        </div>
      </section>

      <section className="wrap">
        <div className="head"><h2>Under ₹1,000</h2><Link to="/shop?max=999">View all</Link></div>
        <Loaded from={small}>{(d) => <div className="grid">{d.items.slice(0, 5).map((p) => <ProductCard key={p.id} product={p} />)}</div>}</Loaded>
      </section>

      <section className="wrap facts">
        <div><h3>Free delivery</h3><p>On orders of {rupees(config.freeShippingAbove)} or more.</p></div>
        <div><h3>Cash on delivery</h3><p>Pay when your parcel arrives.</p></div>
        <div><h3>{config.returnWindowDays}-day returns</h3><p>Return or exchange from your account.</p></div>
        <div><h3>Support</h3><p>{SITE.hours}.</p></div>
      </section>
    </>
  )
}
