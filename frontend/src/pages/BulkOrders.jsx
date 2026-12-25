import { useState } from 'react'
import SidePanel from '../components/SidePanel.jsx'
import { Field, Title } from '../components/ui.jsx'
import { EnquiryForm } from './Contact.jsx'

export default function BulkOrders() {
  const [order, setOrder] = useState({ pieces: '50', by: '' })
  return (
    <SidePanel panel={<><h2>Good for</h2><ul><li>Wedding favours and family sets</li><li>Diwali and joining gifts at work</li><li>School and event outfits</li><li>Shops that want to resell</li></ul></>}>
      <Title>Bulk orders</Title>
      <p className="lead">Tell us what you need and how many. We will call back with a price and a delivery date.</p>
      <EnquiryForm
        subject=""
        message=""
        subjectLabel="What do you need?"
        messageLabel="Sizes, colours, printing or packing"
        button="Ask for a price"
        compose={(m) => `Bulk order. Pieces: ${order.pieces}. Needed by: ${order.by || 'not fixed'}.\n${m}`}
        extra={(
          <div className="two">
            <Field label="How many pieces?" type="number" inputMode="numeric" min={10} max={100000} required value={order.pieces} onChange={(e) => setOrder({ ...order, pieces: e.target.value })} />
            <Field label="Needed by (optional)" type="date" value={order.by} onChange={(e) => setOrder({ ...order, by: e.target.value })} />
          </div>
        )}
      />
    </SidePanel>
  )
}
