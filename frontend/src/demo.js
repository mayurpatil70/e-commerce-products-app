// The demo shop. It is used only while the website has no API to talk to (see api.js), so the
// pages can be shown before the backend is hosted. It can browse and fill a cart, never sell.
import data from './demo-data.json'

const SHIPPING_FREE = 999
const SHIPPING_FEE = 79
const CLOSED = 'This is a demo shop. Accounts, orders and messages open once the shop server is connected.'

let nextVariant = 1
const products = data.products.map((p, i) => {
  const category = data.categories.find((c) => c.slug === p.category)
  return {
    ...p, id: i + 1, brand: 'Mizaat', soldCount: 0, categoryId: category.id, categorySlug: category.slug, categoryName: category.name,
    inStock: true, reviewCount: 0, rating: null, images: [], reviews: [],
    variants: p.sizes.map((label) => ({ id: nextVariant++, label, stock: p.stock })),
  }
})

const iso = (date) => date.toISOString().slice(0, 10)
/** Tours leave on Saturdays, counted from this week. */
function saturday(daysAhead) {
  const date = new Date(`${new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7) + 5 + daysAhead)
  return iso(date)
}
const tours = data.tours.map((t, i) => {
  const departures = t.departures.map((days, k) => ({ id: i * 10 + k + 1, departOn: saturday(days), seatsLeft: 20 }))
  return { ...t, id: i + 1, departures, nextDeparture: departures[0].departOn }
})

const SORTS = {
  'price-low': (a, b) => a.price - b.price,
  'price-high': (a, b) => b.price - a.price,
  discount: (a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp,
}

function search(q) {
  const words = (q.get('q') || '').toLowerCase().split(/\s+/).filter(Boolean)
  const found = products.filter((p) => (!q.get('category') || p.category === q.get('category'))
    && (!q.get('moment') || p.moment === q.get('moment'))
    && (!q.get('size') || p.sizes.includes(q.get('size')))
    && (!q.get('min') || p.price >= Number(q.get('min')))
    && (!q.get('max') || p.price <= Number(q.get('max')))
    && (q.get('onSale') !== 'true' || p.mrp > p.price)
    && words.every((w) => `${p.name} ${p.categoryName} ${p.moment} ${p.description}`.toLowerCase().includes(w)))
    .sort(SORTS[q.get('sort')] || ((a, b) => a.age - b.age))
  const pages = Math.max(1, Math.ceil(found.length / 24))
  const page = Math.max(1, Number(q.get('page')) || 1)
  return { items: found.slice((page - 1) * 24, page * 24), total: found.length, page, pages }
}

function searchTours(q) {
  const word = (q.get('q') || '').toLowerCase()
  const order = { 'price-low': (a, b) => a.price - b.price, 'price-high': (a, b) => b.price - a.price, short: (a, b) => a.days - b.days }[q.get('sort')]
  return tours.filter((t) => (!word || `${t.title} ${t.destination} ${t.startCity} ${t.summary}`.toLowerCase().includes(word))
    && (!q.get('theme') || t.theme === q.get('theme'))
    && (!q.get('maxDays') || t.days <= Number(q.get('maxDays')))
    && (!q.get('maxPrice') || t.price <= Number(q.get('maxPrice'))))
    .sort(order || ((a, b) => a.nextDeparture.localeCompare(b.nextDeparture)))
}

function quote({ items, couponCode }) {
  const lines = items.flatMap(({ variantId, qty }) => {
    const p = products.find((x) => x.variants.some((v) => v.id === variantId))
    const v = p?.variants.find((x) => x.id === variantId)
    return p ? [{ variantId, productId: p.id, slug: p.slug, name: p.name, variantLabel: v.label, imageUrl: p.imageUrl, price: p.price, mrp: p.mrp, qty, stock: v.stock, available: qty <= v.stock }] : []
  })
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0)
  const coupon = data.offers.find((c) => c.code === couponCode?.trim().toUpperCase())
  let discount = 0
  let couponError = null
  if (couponCode && subtotal > 0) {
    if (!coupon) couponError = 'This coupon is not valid or has expired.'
    else if (subtotal < coupon.minOrder) couponError = `Add items worth ₹${coupon.minOrder - subtotal} more to use this coupon.`
    else discount = Math.min(coupon.kind === 'PERCENT' ? Math.floor((subtotal * coupon.value) / 100) : coupon.value, coupon.maxDiscount ?? Infinity)
  }
  const shipping = subtotal === 0 || subtotal - discount >= SHIPPING_FREE ? 0 : SHIPPING_FEE
  return {
    lines, subtotal, savings: lines.reduce((n, l) => n + (l.mrp - l.price) * l.qty, 0), discount, shipping, total: subtotal - discount + shipping,
    couponCode: discount > 0 ? coupon.code : null, couponError, freeShippingAbove: SHIPPING_FREE,
  }
}

const missing = (message) => Object.assign(new Error(message), { status: 404 })

export function answer(method, path, body) {
  const url = new URL(path, 'http://demo')
  const [, area, slug] = url.pathname.split('/')
  const q = url.searchParams
  if (method === 'POST' && path === '/cart/quote') return quote(body)
  if (method === 'GET') {
    if (area === 'config') return { demo: true, onlinePayment: false, freeShippingAbove: SHIPPING_FREE, shippingFee: SHIPPING_FEE, returnWindowDays: 7 }
    if (area === 'categories') return data.categories.map((c) => ({ ...c, productCount: products.filter((p) => p.category === c.slug).length }))
    if (area === 'offers') return data.offers
    if (area === 'sizes') return [...new Set(products.filter((p) => !q.get('category') || p.category === q.get('category')).flatMap((p) => p.sizes))].filter((s) => s !== 'Standard')
    if (area === 'products' && slug) {
      const p = products.find((x) => x.slug === decodeURIComponent(slug))
      if (!p) throw missing('This product is no longer available.')
      return { ...p, related: products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4) }
    }
    if (area === 'products') return search(q)
    if (area === 'tours' && slug) {
      const t = tours.find((x) => x.slug === decodeURIComponent(slug))
      if (!t) throw missing('This tour is no longer available.')
      return t
    }
    if (area === 'tours') return searchTours(q)
  }
  throw Object.assign(new Error(CLOSED), { status: 503 })
}
