import { useState } from 'react'
import { Link } from 'react-router'
import { Title } from '../components/ui.jsx'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
// Months are counted from 1 to 12.
const PLACES = [
  { name: 'Kerala backwaters', find: 'Kerala', art: 'kerala', months: [9, 10, 11, 12, 1, 2, 3], why: 'Dry days and calm water. The hills around Munnar stay cool.', pack: 'Light cotton, a shawl for Munnar, mosquito repellent' },
  { name: 'Manali', find: 'Himachal', art: 'manali', months: [12, 1, 2, 3, 4, 5, 6], why: 'Snow from December to February, green valleys from March to June.', pack: 'Layers, a warm jacket, shoes with grip' },
  { name: 'Rajasthan forts', find: 'Rajasthan', art: 'rajasthan', months: [10, 11, 12, 1, 2, 3], why: 'Warm days and cold desert nights. Summers are very hot.', pack: 'Cotton for the day, a jacket for the night, sunscreen' },
  { name: 'Goa', find: 'Goa', art: 'goa', months: [11, 12, 1, 2], why: 'Dry, breezy and good for swimming. The monsoon closes many beach shacks.', pack: 'Swimwear, sandals, a dry bag for your phone' },
  { name: 'Ladakh', find: 'Ladakh', art: 'ladakh', months: [6, 7, 8, 9], why: 'The high road passes are usually open and the days are clear.', pack: 'Thermals, sunglasses, sunscreen, any medicine your doctor advises for altitude' },
  { name: 'Varanasi', find: 'Varanasi', art: 'varanasi', months: [10, 11, 12, 1, 2, 3], why: 'Pleasant mornings for the boat ride. Fog is common in late December and January.', pack: 'Modest clothes for temples, easy slip-on shoes, a warm layer' },
  { name: 'Andaman islands', find: 'Andaman', art: 'andaman', months: [10, 11, 12, 1, 2, 3, 4, 5], why: 'Clear water and steady ferries. Heavy rain can stop boats from June.', pack: 'Swimwear, reef-safe sunscreen, medicine for sea sickness' },
  { name: 'Ranthambore', find: 'Ranthambore', art: 'ranthambore', months: [10, 11, 12, 1, 2, 3, 4, 5, 6], why: 'The main safari zones close for the monsoon. Hot months are good for sightings near water.', pack: 'Earth colours, a hat, binoculars, a warm layer for winter mornings' },
]

export default function TravelGuide() {
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const good = PLACES.filter((p) => p.months.includes(month))
  return (
    <div className="wrap">
      <Title>When to go where</Title>
      <p className="lead">Pick your month. We will show where the weather is usually on your side.</p>
      <div className="chips scroller" role="group" aria-label="Month">{MONTHS.map((m, i) => <button key={m} className="chip" aria-pressed={month === i + 1} onClick={() => setMonth(i + 1)}>{m}</button>)}</div>
      <p className="muted" role="status">{good.length} {good.length === 1 ? 'place suits' : 'places suit'} {MONTHS[month - 1]}</p>
      <div className="tour-grid">
        {good.map((p) => (
          <article key={p.name} className="tour">
            <img src={`/art/${p.art}.svg`} alt="" width="1000" height="700" loading="lazy" />
            <div><h3><Link to={`/tours?q=${encodeURIComponent(p.find)}`}>{p.name}</Link></h3><p>{p.why}</p><p className="muted">Pack: {p.pack}</p></div>
          </article>
        ))}
      </div>
      <p className="muted">Weather changes from year to year. Check the forecast and local advisories before you travel.</p>
    </div>
  )
}
