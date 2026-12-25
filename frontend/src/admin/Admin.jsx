import { useEffect } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { ThemeButton } from '../components/Theme.jsx'
import { Empty } from '../components/ui.jsx'
import { SITE } from '../site.js'
import { useStore } from '../store.jsx'
import { BookingDetail, Bookings } from './Bookings.jsx'
import Categories from './Categories.jsx'
import Coupons from './Coupons.jsx'
import Customers from './Customers.jsx'
import Dashboard from './Dashboard.jsx'
import Enquiries from './Enquiries.jsx'
import { OrderDetail, Orders, Returns } from './Orders.jsx'
import { ProductForm, Products } from './Products.jsx'
import { TourForm, Tours } from './Tours.jsx'

const LINKS = [['', 'Today'], ['orders', 'Orders'], ['returns', 'Returns'], ['bookings', 'Tour bookings'], ['enquiries', 'Enquiries'], ['products', 'Products'], ['categories', 'Departments'], ['tours', 'Tours'], ['coupons', 'Coupons'], ['customers', 'Customers']]

export default function Admin() {
  const { toast } = useStore()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="admin">
      <nav aria-label="Admin">
        <p className="logo">{SITE.name}</p>
        {LINKS.map(([path, text]) => <NavLink key={path} end={!path} to={`/admin${path && `/${path}`}`}>{text}</NavLink>)}
        <Link to="/">View website</Link>
        <ThemeButton />
      </nav>
      <main id="main">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:no" element={<OrderDetail />} />
          <Route path="returns" element={<Returns />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="bookings/:no" element={<BookingDetail />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:id" element={<ProductForm />} />
          <Route path="categories" element={<Categories />} />
          <Route path="tours" element={<Tours />} />
          <Route path="tours/:id" element={<TourForm />} />
          <Route path="coupons" element={<Coupons />} />
          <Route path="customers" element={<Customers />} />
          <Route path="*" element={<Empty title="This page does not exist" to="/admin" action="Go to Today" />} />
        </Routes>
      </main>
      <div className="toast-area" aria-live="polite">{toast && <p key={toast.id} className={`toast ${toast.bad ? 'bad' : ''}`}>{toast.text}</p>}</div>
    </div>
  )
}
