import SidePanel from '../components/SidePanel.jsx'
import { Title } from '../components/ui.jsx'

const CARE = [
  ['Cotton', 'kurta-rani', ['Wash cold with similar colours. New prints can bleed the first time.', 'Dry in shade, inside out.', 'Iron while slightly damp.']],
  ['Georgette and chinon', 'anarkali-indigo', ['Dry clean when it has embroidery or a heavy border.', 'Steam instead of ironing.', 'Hang on a padded hanger.']],
  ['Velvet', 'farshi-plum', ['Dry clean only.', 'Never press with an iron. Hang it in a steamy bathroom to drop creases.', 'Store hanging or loosely rolled, not folded.']],
  ['Brass and copper', 'diya', ['Rub with tamarind or lemon and salt, then rinse and dry at once.', 'Do not leave water standing in copper overnight for days in a row.', 'Skip the dishwasher.']],
  ['Fashion jewellery', 'jhumka', ['Put it on last, after perfume and hairspray.', 'Wipe with a dry cloth.', 'Keep each pair in its own pouch.']],
  ['Attar and perfume', 'attar', ['Keep it cool and away from sunlight.', 'Close the cap tightly.', 'Test on a small patch of skin first.']],
]

export default function CareGuide() {
  return (
    <SidePanel>
      <Title>Care guide</Title>
      <p className="lead">Small habits that keep good things good. The label on your item always comes first.</p>
      <ul className="care">
        {CARE.map(([name, art, tips]) => <li key={name} className="tile"><img src={`/art/${art}.svg`} alt="" width="96" height="120" loading="lazy" /><div><h2>{name}</h2><ul>{tips.map((t) => <li key={t}>{t}</li>)}</ul></div></li>)}
      </ul>
    </SidePanel>
  )
}
