export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`

// A plain date such as 2027-01-02 has no time zone, so it is shown exactly as written.
export const day = (text) => new Date(`${text}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export const when = (text) => new Date(text).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })

export const nights = (days) => (days === 1 ? '1 day' : `${days} days, ${days - 1} ${days === 2 ? 'night' : 'nights'}`)

export const lines = (text) => (text || '').split('\n').map((l) => l.trim()).filter(Boolean)

export const off = (item) => Math.round(((item.mrp - item.price) / item.mrp) * 100)

const LABELS = {
  PENDING_PAYMENT: 'Waiting for payment', PLACED: 'Placed', PACKED: 'Packed', SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for delivery', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
  REQUESTED: 'Requested', CONFIRMED: 'Confirmed', COMPLETED: 'Completed', APPROVED: 'Approved', REJECTED: 'Rejected',
  PENDING: 'Not paid', PAID: 'Paid', REFUND_DUE: 'Refund due', REFUNDED: 'Refunded',
  COD: 'Cash on delivery', ONLINE: 'Online', LATER: 'Pay after confirmation', RETURN: 'Return', EXCHANGE: 'Exchange',
}
export const label = (code) => LABELS[code] || code
