import { api } from '../api.js'
import { ProductCard } from '../components/Cards.jsx'
import { Loaded, Title, useLoad } from '../components/ui.jsx'

export default function Bestsellers() {
  const products = useLoad('popular', () => api.get('/products?sort=popular'))
  return (
    <div className="wrap">
      <Title>Bestsellers</Title>
      <Loaded from={products}>
        {(d) => {
          const sold = d.items.filter((p) => p.soldCount > 0)
          const list = sold.length > 0 ? sold : d.items.slice(0, 12)
          return (
            <>
              <p className="lead">{sold.length > 0 ? 'Ranked by units sold.' : 'Rankings appear once orders come in. Here are our current picks.'}</p>
              <div className="grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
            </>
          )
        }}
      </Loaded>
    </div>
  )
}
