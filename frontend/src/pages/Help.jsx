import { useState } from 'react'
import { Link } from 'react-router'
import SidePanel from '../components/SidePanel.jsx'
import { Title } from '../components/ui.jsx'
import { rupees } from '../format.js'
import { useStore } from '../store.jsx'

const questions = (c) => [
  ['Orders and delivery', [
    ['How much is delivery?', `Free when the order is ${rupees(c.freeShippingAbove)} or more. Below that it is ${rupees(c.shippingFee)}.`],
    ['Where is my order?', 'Open Track your order and enter the order number and the mobile number used for delivery. If you have an account, your orders are also listed there.'],
    ['Can I cancel an order?', 'Yes, from the order page, until it is shipped. After that you can return it once it arrives.'],
    ['Can I change the address after ordering?', 'Not by yourself. Cancel and order again if it is not shipped yet, or contact us quickly.'],
  ]],
  ['Payment', [
    ['How can I pay?', c.onlinePayment ? 'Cash on delivery, UPI, cards or net banking.' : 'Cash on delivery. Online payment will appear at checkout when it is switched on.'],
    ['My online payment failed. What now?', 'Open the order and press Pay again. Items stay reserved for 30 minutes. If money left your account but the order still says waiting for payment, contact us.'],
    ['Why is my coupon not working?', 'Check the minimum order and the last day on the Offers page. Most coupons work once per customer.'],
  ]],
  ['Returns and exchanges', [
    ['How do I return something?', `Open the order within ${c.returnWindowDays} days of delivery and choose Return or exchange next to the item.`],
    ['When do I get my money back?', 'After the item reaches us and is checked. Online payments go back to the way you paid.'],
    ['Can I swap for another size?', 'Yes. Choose Exchange and pick a size that is in stock.'],
  ]],
  ['Tours', [
    ['Is my seat confirmed when I book?', 'If you choose Pay after we confirm, we hold your seats and call you. If you pay online, the booking is confirmed at once.'],
    ['What is the child price?', 'It is for travellers under 12 years. At least one traveller must be 18 or older.'],
    ['Can I cancel a tour?', 'Yes, from the booking page, any day before departure. The refund follows the tour cancellation policy.'],
  ]],
  ['Account', [
    ['I forgot my password', 'Contact us from the Forgot your password page. After checking it is you, we send a private link that works once.'],
    ['How do I get the app?', 'Open Browse and press Install app. On an iPhone, use Share, then Add to Home Screen in Safari.'],
  ]],
]

export default function Help() {
  const { config } = useStore()
  const [find, setFind] = useState('')
  const words = find.toLowerCase().split(/\s+/).filter(Boolean)
  const groups = questions(config)
    .map(([title, list]) => [title, list.filter(([q, a]) => words.every((w) => `${title} ${q} ${a}`.toLowerCase().includes(w)))])
    .filter(([, list]) => list.length > 0)
  return (
    <SidePanel>
      <Title>Help centre</Title>
      <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search for return, coupon, seats" aria-label="Search help" />
      {groups.length === 0 && <p role="status">No answer matches that. <Link to="/contact">Ask us directly</Link>.</p>}
      {groups.map(([title, list]) => (
        <section key={title}>
          <h2>{title}</h2>
          <div className="inset">{list.map(([q, a]) => <details key={q} open={words.length > 0 || undefined}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
      ))}
    </SidePanel>
  )
}
