import { Navigate, Outlet, useLocation } from 'react-router'
import { useStore } from '../store.jsx'
import { Empty } from './ui.jsx'

export function SignedIn() {
  const { user, ready } = useStore()
  const location = useLocation()
  if (!ready) return <p className="loading" role="status">Loading</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}

export function AdminOnly() {
  const { user } = useStore()
  if (user.role !== 'ADMIN') return <Empty title="This page is only for the shop team" to="/" action="Go to the shop" />
  return <Outlet />
}
