import { Link } from 'react-router'
import { Title } from '../components/ui.jsx'
import { SITE } from '../site.js'
import { useStore } from '../store.jsx'

// Add your own story here: who started the shop, where, and why. Keep it true.
export default function About() {
  const { config } = useStore()
  return (
    <div className="wrap">
      <div className="story">
        <div>
          <Title>{`About ${SITE.name}`}</Title>
          <p className="lead">A good bazaar is where a town buys its cloth, its lamps and its news. We put one online, and added the road trip that usually follows.</p>
          <p>The shop sells ethnic wear, home pieces, fragrance, gadgets and travel gear. The travel desk runs small group tours across India. Both use one account, so your orders and your trips sit side by side.</p>
          <div className="row"><Link className="btn" to="/shop">Shop now</Link><Link className="btn ghost" to="/tours">See tour packages</Link></div>
        </div>
        <img src="/art/lorry.svg" alt="" width="900" height="560" />
      </div>
      <section>
        <h2>What you can count on</h2>
        <div className="tiles">
          <article className="tile"><h3>The price you see</h3><p>Product prices include taxes. Delivery is shown in the cart, before you pay.</p></article>
          <article className="tile"><h3>Real stock, real seats</h3><p>Sizes and tour seats are counted live. If it says 3 left, there are 3 left.</p></article>
          <article className="tile"><h3>Only buyers review</h3><p>A review can be written only after the product is delivered.</p></article>
          <article className="tile"><h3>{config.returnWindowDays} days to change your mind</h3><p>Ask for a return or an exchange from your order page.</p></article>
        </div>
      </section>
    </div>
  )
}
