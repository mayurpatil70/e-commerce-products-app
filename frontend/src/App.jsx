import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { AdminOnly, SignedIn } from './components/Guards.jsx'
import Layout from './components/Layout.jsx'
import { Empty } from './components/ui.jsx'
import About from './pages/About.jsx'
import Account, { Addresses, Bookings, Orders, Profile } from './pages/Account.jsx'
import { ForgotPassword, Login, Register, ResetPassword } from './pages/Auth.jsx'
import Bestsellers from './pages/Bestsellers.jsx'
import Browse from './pages/Browse.jsx'
import BulkOrders from './pages/BulkOrders.jsx'
import CareGuide from './pages/CareGuide.jsx'
import Compare from './pages/Compare.jsx'
import GiftFinder from './pages/GiftFinder.jsx'
import Help from './pages/Help.jsx'
import Offers from './pages/Offers.jsx'
import SizeGuide from './pages/SizeGuide.jsx'
import TravelGuide from './pages/TravelGuide.jsx'
import BookTour from './pages/BookTour.jsx'
import Booking from './pages/Booking.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import { Contact, PlanTrip } from './pages/Contact.jsx'
import Home from './pages/Home.jsx'
import Order from './pages/Order.jsx'
import Policy from './pages/Policy.jsx'
import Product from './pages/Product.jsx'
import Shop from './pages/Shop.jsx'
import Tour from './pages/Tour.jsx'
import Tours from './pages/Tours.jsx'
import Track from './pages/Track.jsx'
import Wishlist from './pages/Wishlist.jsx'

// Customers never download the admin screens.
const Admin = lazy(() => import('./admin/Admin.jsx'))

// When you add a page here, also add it to PageController.java in the backend.
export default function App() {
  return (
    <Suspense fallback={<p className="loading" role="status">Loading</p>}>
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
