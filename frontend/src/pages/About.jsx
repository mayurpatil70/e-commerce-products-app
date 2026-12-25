import { Link } from 'react-router'
import Photo from '../components/Photo.jsx'
import { Title } from '../components/ui.jsx'
import { SITE } from '../site.js'
import { useStore } from '../store.jsx'

// Add your own story here: who started the shop, where, and why. Keep it true.
export default function About() {
  const { config } = useStore()
  return (
    <div className="wrap">
      <div className="feature">
        <Photo src="https://images.unsplash.com/photo-1717585679395-bbe39b5fb6bc" alt="Folded printed fabrics on a table" ratio={0.9} sizes="(max-width: 900px) 100vw, 55vw" eager />
        <div>
          <Title>{`About ${SITE.name}`}</Title>
          <p>{SITE.name} sells Indian occasion wear, jewellery, home pieces and travel gear, and runs small group tours across India.</p>
          <p>Orders and tour bookings are kept in one account, with one support team.</p>
          <div className="row"><Link className="btn" to="/shop">Shop all products</Link><Link className="btn ghost" to="/tours">View tours</Link></div>
        </div>
      </div>
      <section>
        <h2>How we work</h2>
        <div className="tiles">
          <article className="tile"><h3>Clear prices</h3><p>Product prices include taxes. Delivery is shown in the cart before you pay.</p></article>
          <article className="tile"><h3>Live stock and seats</h3><p>Sizes and tour seats are counted as orders come in.</p></article>
          <article className="tile"><h3>Verified reviews</h3><p>Only customers who received a product can review it.</p></article>
          <article className="tile"><h3>{config.returnWindowDays}-day returns</h3><p>Ask for a return or an exchange from your order page.</p></article>
        </div>
      </section>
    </div>
  )
}
