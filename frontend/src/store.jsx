import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, session, storage } from './api.js'

const Store = createContext(null)
const CART_KEY = 'mizaat-cart'
const COMPARE_KEY = 'mizaat-compare'
const COMPARE_MAX = 4

export const useStore = () => useContext(Store)

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!session.exists())
  const [config, setConfig] = useState({ onlinePayment: false, freeShippingAbove: 999, shippingFee: 79, returnWindowDays: 7 })
  const [categories, setCategories] = useState([])
  const [cart, setCart] = useState(() => storage.get(CART_KEY, []))
  const [compare, setCompare] = useState(() => storage.get(COMPARE_KEY, []))
  const [coupon, setCoupon] = useState('')
  const [wishlist, setWishlist] = useState([])
  const [toast, setToast] = useState(null)

  const notify = useCallback((text, bad = false) => setToast({ text, bad, id: Date.now() }), [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    session.whenEnded(() => setUser(null))
    api.get('/config').then(setConfig).catch(() => {})
    if (session.exists()) {
      api.get('/auth/me').then(setUser).catch(() => {}).finally(() => setReady(true))
    }
  }, [])

  const loadCategories = useCallback(() => api.get('/categories').then(setCategories).catch(() => {}), [])
  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  const userId = user?.id
  useEffect(() => {
    if (!userId) return
    api.get('/wishlist').then((items) => setWishlist(items.map((i) => i.id))).catch(() => {})
  }, [userId])

  useEffect(() => storage.set(CART_KEY, cart), [cart])
  useEffect(() => storage.set(COMPARE_KEY, compare), [compare])

  const value = useMemo(() => ({
    user, ready, config, categories, loadCategories, cart, coupon, setCoupon, toast, notify, compare,
    wishlist: user ? wishlist : [],
    cartCount: cart.reduce((n, i) => n + i.qty, 0),
    signIn(result) {
      session.set(result.token)
      setUser(result.user)
    },
    async signOut() {
      await api.post('/auth/logout').catch(() => {})
      session.set('')
      setUser(null)
    },
    addToCart(variantId, qty = 1) {
      setCart((items) => {
        const found = items.find((i) => i.variantId === variantId)
        if (!found) return [...items, { variantId, qty }]
        return items.map((i) => (i.variantId === variantId ? { ...i, qty: Math.min(10, i.qty + qty) } : i))
      })
    },
    setQty(variantId, qty) {
      setCart((items) => (qty < 1 ? items.filter((i) => i.variantId !== variantId) : items.map((i) => (i.variantId === variantId ? { ...i, qty } : i))))
    },
    clearCart() {
      setCart([])
      setCoupon('')
    },
    toggleCompare(slug) {
      const listed = compare.includes(slug)
      if (!listed && compare.length >= COMPARE_MAX) {
        notify(`You can compare ${COMPARE_MAX} products. Remove one first.`, true)
        return
      }
      setCompare(listed ? compare.filter((s) => s !== slug) : [...compare, slug])
      notify(listed ? 'Removed from compare' : 'Added to compare')
    },
    async toggleWish(id) {
      const saved = wishlist.includes(id)
      await (saved ? api.delete(`/wishlist/${id}`) : api.put(`/wishlist/${id}`))
      setWishlist((ids) => (saved ? ids.filter((i) => i !== id) : [...ids, id]))
      notify(saved ? 'Removed from wishlist' : 'Saved to wishlist')
    },
  }), [user, ready, config, categories, loadCategories, cart, coupon, compare, wishlist, toast, notify])

  return <Store.Provider value={value}>{children}</Store.Provider>
}
