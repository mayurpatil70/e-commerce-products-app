import { useParams } from 'react-router'
import SidePanel from '../components/SidePanel.jsx'
import { Empty, Title } from '../components/ui.jsx'
import { rupees } from '../format.js'
import { SITE } from '../site.js'
import { useStore } from '../store.jsx'

// Starter text. Read it carefully, change it to match how you really work, and have it checked before launch.
const POLICIES = {
  shipping: (c) => ['Shipping policy', [
    ['Delivery charge', `Delivery is free when the order is ${rupees(c.freeShippingAbove)} or more. Below that it is ${rupees(c.shippingFee)}.`],
    ['Tracking', 'Once your parcel is shipped, its courier and tracking number appear on your order page and on the Track your order page.'],
    ['Cash on delivery', 'Please keep the exact amount ready. You can also pay online when that choice is shown at checkout.'],
  ]],
  returns: (c) => ['Return and refund policy', [
    ['When you can return', `Ask for a return or exchange within ${c.returnWindowDays} days of delivery, from the order page in your account. Items must be unused, unwashed and have their tags.`],
    ['Cancelling', 'You can cancel an order yourself until it is shipped.'],
    ['Refunds', 'We check the item when it reaches us and then send the refund. Online payments go back to the way you paid. For cash on delivery we will ask for your UPI or bank details by phone.'],
    ['Coupons', 'If you used a coupon, the refund is the amount you really paid for that item.'],
  ]],
  tours: () => ['Tour cancellation policy', [
    ['How to cancel', 'Cancel from the booking page in your account any time before the departure date. Your seats are released at once.'],
    ['Refund', 'The refund depends on how close the departure is and on hotel and transport charges already paid for you. Our team will tell you the exact amount before sending it.'],
    ['If we cancel', 'If we cancel a departure, you can choose another date or a full refund.'],
    ['Documents', 'Every traveller must carry a government photo ID that matches the name on the booking.'],
  ]],
  privacy: () => ['Privacy policy', [
    ['What we keep', 'Your name, email, mobile number, delivery addresses, orders, bookings and the names and ages of travellers you add. Passwords are stored scrambled, so nobody can read them.'],
    ['Why we keep it', 'To deliver your orders, run your trips and answer your messages.'],
    ['Who sees it', 'Couriers get your name, phone and address. Hotels and drivers get traveller names. Online payments are handled by Razorpay, and we never see your card details.'],
    ['Your choices', 'Contact us to see, correct or delete your data.'],
    ['On your device', 'We save your cart and sign-in on your device so you do not lose them. We use no advertising trackers.'],
  ]],
  terms: () => ['Terms of use', [
    ['Orders', 'An order is accepted when we ship it. If an item is out of stock or priced by mistake, we will tell you and refund anything you paid.'],
    ['Tours', 'Day plans can change because of weather, road or safety reasons. We will offer the closest possible alternative.'],
    ['Accounts', 'Keep your password private. You are responsible for orders placed from your account.'],
  ]],
}

export default function Policy() {
  const { name } = useParams()
  const { config } = useStore()
  if (!Object.hasOwn(POLICIES, name)) return <Empty title="This page does not exist" to="/" action="Go to the shop" />
  const [title, sections] = POLICIES[name](config)
  return (
    <SidePanel>
      <Title>{title}</Title>
      {sections.map(([heading, text]) => <section key={heading}><h2>{heading}</h2><p>{text}</p></section>)}
      <p className="muted">Questions? {SITE.email ? <a href={`mailto:${SITE.email}`}>{SITE.email}</a> : 'Use the contact page.'}</p>
    </SidePanel>
  )
}
