import { Link } from 'react-router'
import { SITE } from '../site.js'

/** Reading and form pages: content on the left edge, help on the right, on the same grid as the shop. */
export default function SidePanel({ children, panel }) {
  return (
    <div className="wrap">
      <div className="split">
        <div className="reading">{children}</div>
        <aside className="summary">
          {panel}
          <h2>Need a hand?</h2>
          <p>{SITE.hours}</p>
          {SITE.phone && <a href={`tel:${SITE.phone.replace(/\s/g, '')}`}>{SITE.phone}</a>}
          <nav className="links-list" aria-label="Help">
            <Link to="/help">Help centre</Link>
            <Link to="/track">Track your order</Link>
            <Link to="/policies/returns">Returns and refunds</Link>
            <Link to="/contact">Contact us</Link>
          </nav>
        </aside>
      </div>
    </div>
  )
}
