import { Link } from 'react-router'
import { picture } from '../api.js'
import Install from '../components/Install.jsx'
import { ThemePicker } from '../components/Theme.jsx'
import { Icon, Title } from '../components/ui.jsx'
import { MOMENTS } from '../site.js'
import { useStore } from '../store.jsx'

function Group({ title, rows }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul className="inset">
        {rows.map(([to, text, image]) => <li key={to}><Link to={to}>{image && <img src={picture(image)} alt="" width="44" height="55" />}<span>{text}</span><Icon name="next" /></Link></li>)}
      </ul>
    </section>
  )
}

/** The menu for phones: every part of the shop, one tap away. */
export default function Browse() {
  const { categories } = useStore()
  return (
    <div className="wrap">
      <Title>Browse</Title>
      <div className="browse">
        <Group title="Departments" rows={[['/shop', 'All products', '/art/cubes.svg'], ...categories.map((c) => [`/shop?category=${c.slug}`, c.name, c.imageUrl])]} />
        <Group title="Occasions" rows={MOMENTS.map((m) => [`/shop?moment=${m.id}`, m.label, `/art/${m.art}.svg`])} />
        <Group title="Good places to start" rows={[['/offers', 'Offers'], ['/bestsellers', 'Bestsellers'], ['/gift-finder', 'Gift finder'], ['/compare', 'Compare products'], ['/bulk-orders', 'Bulk orders']]} />
        <Group title="Travel" rows={[['/tours', 'Tour packages'], ['/travel-guide', 'When to go where'], ['/plan-a-trip', 'Plan a private trip']]} />
        <Group title="Help" rows={[['/help', 'Help centre'], ['/track', 'Track your order'], ['/size-guide', 'Size guide'], ['/care-guide', 'Care guide'], ['/contact', 'Contact us'], ['/about', 'About us']]} />
        <section>
          <h2>Appearance</h2>
          <ThemePicker />
          <Install />
        </section>
      </div>
    </div>
  )
}
