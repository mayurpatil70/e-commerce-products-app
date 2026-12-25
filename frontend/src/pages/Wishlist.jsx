import { api } from '../api.js'
import { ProductCard } from '../components/Cards.jsx'
import { Empty, Loaded, Title, useLoad } from '../components/ui.jsx'
import { useStore } from '../store.jsx'

export default function Wishlist() {
  const { wishlist } = useStore()
  const saved = useLoad('wishlist', () => api.get('/wishlist'))
  return (
    <div className="wrap">
      <Title>Wishlist</Title>
      <Loaded from={saved}>
        {(all) => {
          const list = all.filter((p) => wishlist.includes(p.id))
          return list.length === 0
            ? <Empty title="Nothing saved yet" to="/shop" action="Find something you like">Tap the heart on any product to keep it here.</Empty>
            : <div className="grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        }}
      </Loaded>
    </div>
  )
}
