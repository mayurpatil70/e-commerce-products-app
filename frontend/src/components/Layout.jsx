import { Fragment, Suspense, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { api } from '../api.js'
import { rupees } from '../format.js'
import { SITE, WOMEN_TYPES } from '../site.js'
import { useStore } from '../store.jsx'
import Logo, { FullLogo } from './Logo.jsx'
import { ThemeButton } from './Theme.jsx'
import { Icon, Problem, useAction } from './ui.jsx'

function Search() {
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const current = location.pathname === '/shop' ? params.get('q') || '' : ''
  return (
    <form
      key={current}
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        const q = new FormData(e.currentTarget).get('q').trim()
        document.activeElement?.blur()
        navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
      }}
    >
      <Icon name="search" />
      <input name="q" type="search" enterKeyHint="search" defaultValue={current} placeholder="Search sarees, kurtas and more" aria-label="Search products" maxLength={80} />
    </form>
  )
}

function Newsletter() {
  const { busy, error, run } = useAction()
  const [done, setDone] = useState(false)
  if (done) return <p role="status">You are on the list. We will write when something new arrives.</p>
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const email = new FormData(e.currentTarget).get('email')
        run(async () => {
          await api.post('/subscribe', { email })
          setDone(true)
        })
      }}
    >
      <label htmlFor="news">New arrivals and trip dates by email</label>
      <div className="join">
        <input id="news" name="email" type="email" required placeholder="you@example.com" autoComplete="email" maxLength={160} />
        <button className="btn" disabled={busy}>Subscribe</button>
      </div>
      <Problem>{error}</Problem>
    </form>
  )
}

const TABS = [
  { to: '/', icon: 'home', text: 'Home', match: (p) => p === '/' },
  { to: '/browse', icon: 'grid', text: 'Browse', match: (p) => /^\/(browse|shop|product|offers|bestsellers|gift-finder|compare)/.test(p) },
  { to: '/tours', icon: 'compass', text: 'Tours', match: (p) => /^\/(tours|travel-guide|plan-a-trip)/.test(p) },
  { to: '/cart', icon: 'bag', text: 'Cart', match: (p) => /^\/(cart|checkout)/.test(p) },
  { to: '/account', icon: 'person', text: 'Account', match: (p) => /^\/(account|login|register|wishlist)/.test(p) },
]

/** The bar at the bottom of phone screens. */
function TabBar({ cartCount }) {
  const { pathname } = useLocation()
  const index = TABS.findIndex((t) => t.match(pathname))
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((t, i) => (
        <Link key={t.to} to={t.to} aria-current={i === index ? 'page' : undefined}>
          <Icon name={t.icon} />
          <span>{t.text}</span>
          {t.to === '/cart' && cartCount > 0 && <b className="count" aria-label={`${cartCount} items`}>{cartCount}</b>}
        </Link>
      ))}
    </nav>
  )
}

export default function Layout() {
  const { user, cartCount, categories, config, toast } = useStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  // An installed app has no browser back button, so inner pages show one.
  const inner = !TABS.some((t) => t.to === pathname)
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <p className="strip">{config.demo ? 'Demo shop. Orders are not open yet.' : `Free delivery above ${rupees(config.freeShippingAbove)}. Cash on delivery.`}</p>
      <header className="top">
        <div className="top-row">
          {inner && <button type="button" className="round back" aria-label="Back" onClick={goBack}><Icon name="back" /></button>}
          <Link className="logo" to="/"><Logo /></Link>
          <Search />
          <nav className="tools" aria-label="Your account">
            {user?.role === 'ADMIN' && <Link className="admin-link" to="/admin">Admin</Link>}
            <Link className="wide-only" to={user ? '/account' : '/login'}><Icon name="person" /><span>{user ? user.name.split(' ')[0] : 'Sign in'}</span></Link>
            <Link className="round" to="/wishlist" aria-label="Wishlist"><Icon name="heart" /></Link>
            <Link className="round wide-only" to="/cart" aria-label={`Cart, ${cartCount} items`}><Icon name="bag" />{cartCount > 0 && <b className="count">{cartCount}</b>}</Link>
            <ThemeButton />
          </nav>
        </div>
        <nav className="cats" aria-label="Departments">
          {categories.map((c) => (
            <Fragment key={c.id}>
              <Link to={`/shop?category=${c.slug}`}>{c.name}</Link>
              {c.slug === 'women' && WOMEN_TYPES.slice(0, 3).map((t) => <Link key={t.label} to={t.to}>{t.label}</Link>)}
            </Fragment>
          ))}
          <NavLink to="/offers">Offers</NavLink>
          <NavLink to="/tours">Tour packages</NavLink>
        </nav>
      </header>
      <main id="main"><Suspense fallback={<p className="loading tall" role="status">Loading</p>}><Outlet /></Suspense></main>
      <footer>
        <div className="foot">
          <section>
            <FullLogo />
            <Newsletter />
          </section>
          <section>
            <h2>Shop</h2>
            <Link to="/shop">All products</Link>
            <Link to="/offers">Offers</Link>
            <Link to="/bestsellers">Bestsellers</Link>
            <Link to="/gift-finder">Gift finder</Link>
            <Link to="/compare">Compare products</Link>
            <Link to="/bulk-orders">Bulk orders</Link>
          </section>
          <section>
            <h2>Travel</h2>
            <Link to="/tours">Tour packages</Link>
            <Link to="/travel-guide">Best time to visit</Link>
            <Link to="/plan-a-trip">Plan a private trip</Link>
            <Link to="/policies/tours">Tour cancellation</Link>
          </section>
          <section>
            <h2>Help</h2>
            <Link to="/help">Help centre</Link>
            <Link to="/track">Track your order</Link>
            <Link to="/size-guide">Size guide</Link>
            <Link to="/care-guide">Care guide</Link>
            <Link to="/policies/shipping">Shipping</Link>
            <Link to="/policies/returns">Returns and refunds</Link>
          </section>
          <section>
            <h2>{SITE.name}</h2>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact us</Link>
            <Link to="/policies/privacy">Privacy policy</Link>
            <Link to="/policies/terms">Terms of use</Link>
            {SITE.phone && <a href={`tel:${SITE.phone.replace(/\s/g, '')}`}>{SITE.phone}</a>}
            {SITE.whatsapp && <a href={`https://wa.me/${SITE.whatsapp}`} rel="noreferrer" target="_blank">WhatsApp</a>}
            {SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}
            {SITE.address && <p>{SITE.address}</p>}
            {['instagram', 'facebook', 'youtube'].filter((s) => SITE[s]).map((s) => <a key={s} href={SITE[s]} rel="noreferrer" target="_blank">{s[0].toUpperCase() + s.slice(1)}</a>)}
          </section>
        </div>
      </footer>
      <TabBar cartCount={cartCount} />
      <div className="toast-area" aria-live="polite">{toast && <p key={toast.id} className={`toast ${toast.bad ? 'bad' : ''}`}>{toast.text}</p>}</div>
    </>
  )
}
