import { useState } from 'react'
import SidePanel from '../components/SidePanel.jsx'
import { Title } from '../components/ui.jsx'

// Body measurements in inches. Check these against your own suppliers' charts before launch.
const CHARTS = {
  Women: { head: ['Size', 'Bust', 'Waist', 'Hip'], rows: [['S', 34, 28, 38], ['M', 36, 30, 40], ['L', 38, 32, 42], ['XL', 40, 34, 44], ['XXL', 42, 36, 46]] },
  Men: { head: ['Size', 'Chest', 'Waist', 'Shoulder'], rows: [['S', 36, 30, 17], ['M', 38, 32, 17.5], ['L', 40, 34, 18], ['XL', 42, 36, 18.5], ['XXL', 44, 38, 19]] },
  Kids: { head: ['Age', 'Height', 'Chest'], rows: [['2-3 yrs', 38, 21], ['4-5 yrs', 43, 23], ['6-7 yrs', 47, 25], ['8-9 yrs', 52, 27]] },
  Juttis: { head: ['UK size', 'Foot length'], rows: [['4', 9.1], ['5', 9.4], ['6', 9.8], ['7', 10.1], ['8', 10.4]] },
  Bangles: { head: ['Size', 'Inside width'], rows: [['2.4', 2.25], ['2.6', 2.375], ['2.8', 2.5]] },
}

export default function SizeGuide() {
  const [kind, setKind] = useState('Women')
  const [cm, setCm] = useState(false)
  const chart = CHARTS[kind]
  const show = (n) => (cm ? (n * 2.54).toFixed(1) : String(n))
  return (
    <SidePanel>
      <Title>Size guide</Title>
      <div className="row spread">
        <div className="chips" role="group" aria-label="Who is it for">{Object.keys(CHARTS).map((k) => <button key={k} className="chip" aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}</div>
        <div className="segments" role="group" aria-label="Units"><button aria-pressed={!cm} onClick={() => setCm(false)}>Inches</button><button aria-pressed={cm} onClick={() => setCm(true)}>Centimetres</button></div>
      </div>
      <div className="table surface">
        <table>
          <caption>{kind}, body measurements in {cm ? 'centimetres' : 'inches'}</caption>
          <thead><tr>{chart.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{chart.rows.map(([size, ...values]) => <tr key={size}><th scope="row">{size}</th>{values.map((v, i) => <td key={i}>{show(v)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <section>
        <h2>How to measure</h2>
        {kind === 'Bangles' ? <p>Take a bangle that slides on comfortably and measure straight across the inside, from edge to edge.</p>
          : kind === 'Juttis' ? <p>Stand on a sheet of paper, mark your heel and longest toe, and measure between the marks. Measure in the evening, when feet are largest.</p>
            : <p>Keep the tape level and loose enough for one finger. Measure over light clothes. If you fall between two sizes, take the larger one for a kurta you will wear all day.</p>}
      </section>
    </SidePanel>
  )
}
