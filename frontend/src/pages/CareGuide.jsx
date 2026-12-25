import { picture } from '../api.js'
import SidePanel from '../components/SidePanel.jsx'
import { Title } from '../components/ui.jsx'

const CARE = [
  ['Cotton', '1693023656257-87c142566ad3', ['Wash cold with similar colours. New prints can bleed the first time.', 'Dry in shade, inside out.', 'Iron while slightly damp.']],
  ['Georgette and chinon', '1583391733956-3750e0ff4e8b', ['Dry clean when it has embroidery or a heavy border.', 'Steam instead of ironing.', 'Hang on a padded hanger.']],
  ['Velvet', '1777980808039-c8be538797f0', ['Dry clean only.', 'Do not press with an iron. Use a steamer from the reverse side.', 'Store hanging or loosely rolled, not folded.']],
  ['Brass and copper', '1575989762363-c7ce0137427a', ['Rub with tamarind or lemon and salt, then rinse and dry at once.', 'Do not leave water standing in copper overnight for days in a row.', 'Skip the dishwasher.']],
  ['Fashion jewellery', '1671642883395-0ab89c3ac890', ['Put it on last, after perfume and hairspray.', 'Wipe with a dry cloth.', 'Keep each pair in its own pouch.']],
  ['Oils and candles', '1608571423539-e951b9b3871e', ['Keep it cool and away from sunlight.', 'Close the cap tightly.', 'Test oils on a small patch of skin first. Never leave a candle unattended.']],
]

export default function CareGuide() {
  return (
    <SidePanel>
      <Title>Care guide</Title>
      <p className="lead">How to clean and store what you buy. Always follow the label on the item first.</p>
      <ul className="care">
        {CARE.map(([name, art, tips]) => <li key={name} className="tile"><img src={picture(`https://images.unsplash.com/photo-${art}`)} alt="" width="96" height="120" loading="lazy" /><div><h2>{name}</h2><ul>{tips.map((t) => <li key={t}>{t}</li>)}</ul></div></li>)}
      </ul>
    </SidePanel>
  )
}
