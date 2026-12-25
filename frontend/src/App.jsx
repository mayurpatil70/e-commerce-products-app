import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { AdminOnly, SignedIn } from './components/Guards.jsx'
import Layout from './components/Layout.jsx'
import SmoothScroll from './components/SmoothScroll.jsx'
import { Empty } from './components/ui.jsx'
import Home from './pages/Home.jsx'
import Product from './pages/Product.jsx'
import Shop from './pages/Shop.jsx'

// Each page is downloaded when it is first opened, which keeps the first visit fast.
const About = lazy(() => import('./pages/About.jsx'))
const Account = lazy(() => import('./pages/Account.jsx'))
const Addresses = lazy(() => import('./pages/Account.jsx').then((m) => ({ default: m.Addresses })))
const Bookings = lazy(() => import('./pages/Account.jsx').then((m) => ({ default: m.Bookings })))
const Orders = lazy(() => import('./pages/Account.jsx').then((m) => ({ default: m.Orders })))
const Profile = lazy(() => import('./pages/Account.jsx').then((m) => ({ default: m.Profile })))
const ForgotPassword = lazy(() => import('./pages/Auth.jsx').then((m) => ({ default: m.ForgotPassword })))
const Login = lazy(() => import('./pages/Auth.jsx').then((m) => ({ default: m.Login })))
const Register = lazy(() => import('./pages/Auth.jsx').then((m) => ({ default: m.Register })))
const ResetPassword = lazy(() => import('./pages/Auth.jsx').then((m) => ({ default: m.ResetPassword })))
const Bestsellers = lazy(() => import('./pages/Bestsellers.jsx'))
const Browse = lazy(() => import('./pages/Browse.jsx'))
const BulkOrders = lazy(() => import('./pages/BulkOrders.jsx'))
const CareGuide = lazy(() => import('./pages/CareGuide.jsx'))
const Compare = lazy(() => import('./pages/Compare.jsx'))
const GiftFinder = lazy(() => import('./pages/GiftFinder.jsx'))
const Help = lazy(() => import('./pages/Help.jsx'))
const Offers = lazy(() => import('./pages/Offers.jsx'))
const SizeGuide = lazy(() => import('./pages/SizeGuide.jsx'))
const TravelGuide = lazy(() => import('./pages/TravelGuide.jsx'))
const BookTour = lazy(() => import('./pages/BookTour.jsx'))
const Booking = lazy(() => import('./pages/Booking.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx').then((m) => ({ default: m.Contact })))
const PlanTrip = lazy(() => import('./pages/Contact.jsx').then((m) => ({ default: m.PlanTrip })))
const Order = lazy(() => import('./pages/Order.jsx'))
const Policy = lazy(() => import('./pages/Policy.jsx'))
const Tour = lazy(() => import('./pages/Tour.jsx'))
const Tours = lazy(() => import('./pages/Tours.jsx'))
const Track = lazy(() => import('./pages/Track.jsx'))
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'))
// Customers never download the admin screens.
const Admin = lazy(() => import('./admin/Admin.jsx'))

// When you add a page here, also add it to PageController.java in the backend.
export default function App() {
  return (
    <Suspense fallback={<p className="loading tall" role="status">Loading</p>}>
      <SmoothScroll />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="product/:slug" element={<Product />} />
          <Route path="cart" element={<Cart />} />
          <Route path="about" element={<About />} />
          <Route path="bestsellers" element={<Bestsellers />} />
          <Route path="browse" element={<Browse />} />
          <Route path="bulk-orders" element={<BulkOrders />} />
          <Route path="care-guide" element={<CareGuide />} />
          <Route path="compare" element={<Compare />} />
          <Route path="gift-finder" element={<GiftFinder />} />
          <Route path="help" element={<Help />} />
          <Route path="offers" element={<Offers />} />
          <Route path="size-guide" element={<SizeGuide />} />
          <Route path="travel-guide" element={<TravelGuide />} />
          <Route path="tours" element={<Tours />} />
          <Route path="tours/:slug" element={<Tour />} />
          <Route path="plan-a-trip" element={<PlanTrip />} />
          <Route path="track" element={<Track />} />
          <Route path="contact" element={<Contact />} />
          <Route path="policies/:name" element={<Policy />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route element={<SignedIn />}>
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="tours/:slug/book" element={<BookTour />} />
            <Route path="account" element={<Account />}>
              <Route index element={<Orders />} />
              <Route path="orders" element={<Orders />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="addresses" element={<Addresses />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="account/orders/:no" element={<Order />} />
            <Route path="account/bookings/:no" element={<Booking />} />
          </Route>
          <Route path="*" element={<Empty title="This page does not exist" to="/" action="Go to the shop">The link may be old or mistyped.</Empty>} />
        </Route>
        <Route element={<SignedIn />}>
          <Route element={<AdminOnly />}>
            <Route path="admin/*" element={<Admin />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
