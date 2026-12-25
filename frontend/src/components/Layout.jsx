import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { api } from '../api.js'
import { rupees } from '../format.js'
import { SITE } from '../site.js'
import { useStore } from '../store.jsx'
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
        navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
      }}
    >
      <input name="q" type="search" defaultValue={current} placeholder="Search kurtas, attar, trolley bags" aria-label="Search products" maxLength={80} />
      <button aria-label="Search"><Icon name="search" /></button>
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

export default function Layout() {
  const { user, cartCount, categories, config, toast } = useStore()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <p className="strip">Free delivery above {rupees(config.freeShippingAbove)}. Cash on delivery.</p>
      <header className="top">
        <Link className="logo" to="/">{SITE.name}</Link>
        <Search />
        <nav className="tools" aria-label="Your account">
          {user?.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
          <Link to={user ? '/account' : '/login'}><Icon name="person" /><span>{user ? user.name.split(' ')[0] : 'Sign in'}</span></Link>
          <Link to="/wishlist"><Icon name="heart" /><span>Wishlist</span></Link>
          <Link to="/cart" aria-label={`Cart, ${cartCount} items`}><Icon name="bag" /><span>Cart</span>{cartCount > 0 && <b className="count">{cartCount}</b>}</Link>
        </nav>
      </header>
      <nav className="cats" aria-label="Departments">
        <NavLink className="tours-link" to="/tours">Tour packages</NavLink>
        <Link to="/shop?sort=new">New in</Link>
        {categories.map((c) => <Link key={c.id} to={`/shop?category=${c.slug}`}>{c.name}</Link>)}
      </nav>
      <main id="main"><Outlet /></main>
      <footer>
        <div className="foot">
          <section>
            <p className="logo">{SITE.name}</p>
            <Newsletter />
          </section>
          <section>
            <h2>Shop</h2>
            <Link to="/shop">All products</Link>
            <Link to="/shop?moment=wedding">Wedding guest</Link>
            <Link to="/shop?moment=gifting">Gifting</Link>
            <Link to="/tours">Tour packages</Link>
            <Link to="/plan-a-trip">Plan a private trip</Link>
          </section>
          <section>
            <h2>Help</h2>
            <Link to="/track">Track your order</Link>
            <Link to="/account/orders">Return or exchange</Link>
            <Link to="/contact">Contact us</Link>
            <Link to="/policies/shipping">Shipping policy</Link>
            <Link to="/policies/returns">Return and refund policy</Link>
            <Link to="/policies/tours">Tour cancellation policy</Link>
            <Link to="/policies/privacy">Privacy policy</Link>
            <Link to="/policies/terms">Terms of use</Link>
          </section>
          <section>
            <h2>Talk to us</h2>
            <p>{SITE.hours}</p>
            {SITE.phone && <a href={`tel:${SITE.phone.replace(/\s/g, '')}`}>{SITE.phone}</a>}
            {SITE.whatsapp && <a href={`https://wa.me/${SITE.whatsapp}`} rel="noreferrer" target="_blank">WhatsApp</a>}
            {SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}
            {SITE.address && <p>{SITE.address}</p>}
            {['instagram', 'facebook', 'youtube'].filter((s) => SITE[s]).map((s) => <a key={s} href={SITE[s]} rel="noreferrer" target="_blank">{s[0].toUpperCase() + s.slice(1)}</a>)}
          </section>
        </div>
      </footer>
      <div className="toast-area" aria-live="polite">{toast && <p key={toast.id} className={`toast ${toast.bad ? 'bad' : ''}`}>{toast.text}</p>}</div>
    </>
  )
}
