import { useState } from 'react'
import { api, query } from '../api.js'
import { ProductCard } from '../components/Cards.jsx'
import { Empty, Loaded, Title, useLoad } from '../components/ui.jsx'

const WHO = [
  ['her', 'Her', { category: 'womens-ethnic' }], ['him', 'Him', { category: 'mens-ethnic' }], ['child', 'A child', { category: 'kids' }],
  ['home', 'A new home', { category: 'home-kitchen' }], ['traveller', 'A traveller', { moment: 'travel' }], ['anyone', 'Anyone', { moment: 'gifting' }],
]
const BUDGET = [['', 'Any budget'], ['500', 'Up to ₹500'], ['1000', 'Up to ₹1,000'], ['2000', 'Up to ₹2,000'], ['5000', 'Up to ₹5,000']]

export default function GiftFinder() {
  const [who, setWho] = useState('anyone')
  const [max, setMax] = useState('')
  const key = query({ ...WHO.find(([id]) => id === who)[2], max, inStock: 'true', sort: 'price-low' })
  const gifts = useLoad(key, () => api.get(`/products${key}`))
  return (
    <div className="wrap">
      <Title>Gift finder</Title>
      <div className="finder surface">
        <fieldset><legend>Who is it for?</legend><div className="chips">{WHO.map(([id, text]) => <button key={id} type="button" className="chip" aria-pressed={who === id} onClick={() => setWho(id)}>{text}</button>)}</div></fieldset>
        <fieldset><legend>How much?</legend><div className="chips">{BUDGET.map(([id, text]) => <button key={id} type="button" className="chip" aria-pressed={max === id} onClick={() => setMax(id)}>{text}</button>)}</div></fieldset>
      </div>
      <Loaded from={gifts}>
        {(d) => (d.items.length === 0 ? <Empty title="Nothing in this budget yet" to="/shop" action="See all products">Try the next budget up, or another person.</Empty>
          : <><p className="muted" role="status">{d.total} {d.total === 1 ? 'idea' : 'ideas'}</p><div className="grid">{d.items.map((p) => <ProductCard key={p.id} product={p} />)}</div></>)}
      </Loaded>
    </div>
  )
}
