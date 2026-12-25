import { useEffect } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { TourCard } from '../components/Cards.jsx'
import Photo from '../components/Photo.jsx'
import { QuadCard, Shelf } from '../components/Shelf.jsx'
import { Loaded, useLoad } from '../components/ui.jsx'
import { rupees } from '../format.js'
import { MOMENTS, SITE, WOMEN_BUDGETS, WOMEN_TYPES } from '../site.js'
import { useStore } from '../store.jsx'

const UNSPLASH = 'https://images.unsplash.com/photo-'

function Panel({ to, photo, alt, ratio, sizes, title, text, action, main }) {
  const Heading = main ? 'h1' : 'h2'
  return (
    <Link to={to} className="panel-link">
      <Photo src={UNSPLASH + photo} alt={alt} ratio={ratio} sizes={sizes} max={1920} eager />
      <div>
        <Heading>{title}</Heading>
        <p>{text}</p>
        <span className="btn light">{action}</span>
      </div>
    </Link>
  )
}

export default function Home() {
  const { config } = useStore()
  const tours = useLoad('home', () => api.get('/tours'))
  useEffect(() => {
    document.title = `${SITE.name} | Sarees, kurta sets, lehengas and jewellery`
  }, [])
  return (
    <>
      <section className="hero">
        <Panel main to="/shop?category=women&q=saree" photo="1617627143750-d86bc21e42bb" alt="Woman in a red and orange silk saree with gold jewellery" ratio={0.95} sizes="(max-width: 900px) 100vw, 60vw" title="Sarees for every function" text="Silk, cotton and linen, from daily wear to weddings." action="Shop sarees" />
        <div className="hero-side">
          <Panel to="/shop?category=women&q=kurta" photo="1741847639057-b51a25d42892?crop=top" alt="Woman in a pink block print kurta set" ratio={0.8} sizes="(max-width: 900px) 50vw, 40vw" title="Kurta sets" text="Cotton prints for work and home." action="Shop kurtas" />
          <Panel to="/shop?category=jewellery-footwear" photo="1601121141461-9d6647bca1ed" alt="Gold-tone temple necklace with red stones" ratio={0.8} sizes="(max-width: 900px) 50vw, 40vw" title="Jewellery and juttis" text="Pieces to finish the outfit." action="Shop now" />
        </div>
      </section>

      <section className="wrap">
        <h2>Shop women&apos;s wear</h2>
        <div className="tiles-row">
          {WOMEN_TYPES.map((t) => (
            <Link key={t.label} to={t.to} className="pic-link">
              <Photo src={t.photo} ratio={1.2} sizes="(max-width: 900px) 36vw, 14vw" max={720} />
              <span>{t.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="band">
        <div className="wrap quads">
          <QuadCard title="Everyday and festive sarees" find="category=women&q=saree" />
          <QuadCard title="Kurtas and kurta sets" find="category=women&q=kurta" />
          <QuadCard title="Lehengas for weddings" find="category=women&q=lehenga" />
          <QuadCard title="Jewellery and juttis" find="category=jewellery-footwear" />
        </div>
      </section>

      <Shelf title="New for women" find="category=women" />

      <section className="wrap">
        <h2>Women&apos;s wear by budget</h2>
        <div className="budgets">
          {WOMEN_BUDGETS.map((b) => (
            <Link key={b.label} to={b.to} className="panel-link">
              <Photo src={b.photo} ratio={1.1} sizes="(max-width: 900px) 50vw, 25vw" max={960} />
              <div><h3>{b.label}</h3></div>
            </Link>
          ))}
        </div>
      </section>

      <Shelf title="Biggest discounts on women's wear" find="category=women&onSale=true&sort=discount" />

      <section className="wrap">
        <div className="feature">
          <Photo src={`${UNSPLASH}1767955694884-d4bf352c23c2`} alt="Marigold bridal lehenga with a maroon dupatta" ratio={0.9} sizes="(max-width: 900px) 100vw, 55vw" />
          <div>
            <h2>Bridal lehengas</h2>
            <p>Embroidered skirts with matching blouses and dupattas, in sizes S to XXL.</p>
            <Link className="btn" to="/shop?category=women&q=lehenga">Shop lehengas</Link>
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
        <div className="wrap quads">
          <QuadCard title="For men" find="category=men" />
          <QuadCard title="For kids" find="category=kids" />
          <QuadCard title="For the home" find="category=home" />
          <QuadCard title="Bags and accessories" find="category=bags-accessories" />
        </div>
      </section>

      <section className="wrap">
        <div className="head"><h2>Tour packages</h2><Link to="/tours">View all</Link></div>
        <Loaded from={tours}>{(list) => <div className="tour-grid small">{list.slice(0, 4).map((t) => <TourCard key={t.id} tour={t} />)}</div>}</Loaded>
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
