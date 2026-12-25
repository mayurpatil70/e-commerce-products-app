import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { label } from '../format.js'
import { SITE } from '../site.js'

/** Loads data when the page opens or its key changes. Ignores answers that arrive too late. */
export function useLoad(key, load) {
  const [state, setState] = useState({ key: null, data: null, error: null })
  const [turn, setTurn] = useState(0)
  const latest = useRef(load)
  useEffect(() => {
    latest.current = load
  })
  useEffect(() => {
    let current = true
    latest.current().then(
      (data) => current && setState({ key, data, error: null }),
      (error) => current && setState({ key, data: null, error }),
    )
    return () => {
      current = false
    }
  }, [key, turn])
  const reload = useCallback(() => {
    api.forget()
    setTurn((n) => n + 1)
  }, [])
  const fresh = state.key === key
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, stale: state.data, reload }
}

export function Loaded({ from, children }) {
  if (from.error) {
    return (
      <div className="empty" role="alert">
        <h2>{from.error.message}</h2>
        <button className="btn ghost" onClick={from.reload}>Try again</button>
      </div>
    )
  }
  if (!from.data) return <p className="loading" role="status">Loading</p>
  return children(from.data)
}

export function Title({ children }) {
  useEffect(() => {
    document.title = `${children} | ${SITE.name}`
  }, [children])
  return <h1>{children}</h1>
}

export function Empty({ title, children, to, action }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {to && <Link className="btn" to={to}>{action}</Link>}
    </div>
  )
}

export function Field({ label: text, hint, as: Tag = 'input', children, className = '', ...props }) {
  const id = useId()
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{text}</label>
      <Tag id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...props}>{children}</Tag>
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  )
}

/** Mobile number box that keeps only 10 digits, even if +91 or spaces are pasted in. */
export function PhoneField({ value, onChange, label: text = 'Mobile number', ...props }) {
  const clean = (v) => {
    const digits = v.replace(/\D/g, '')
    return (digits.length > 10 && digits.startsWith('91') ? digits.slice(2) : digits.replace(/^0+/, '')).slice(0, 10)
  }
  return <Field label={text} type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" value={value} onChange={(e) => onChange(clean(e.target.value))} {...props} />
}

export function Problem({ children }) {
  return children ? <p className="problem" role="alert">{children}</p> : null
}

const TONE = { DELIVERED: 'good', CONFIRMED: 'good', COMPLETED: 'good', PAID: 'good', REFUNDED: 'good', APPROVED: 'good', CANCELLED: 'bad', REJECTED: 'bad', REFUND_DUE: 'warn', PENDING_PAYMENT: 'warn', REQUESTED: 'warn' }
export function Badge({ code }) {
  return <span className={`badge ${TONE[code] || ''}`}>{label(code)}</span>
}

export function Stars({ value, count }) {
  if (!count) return null
  return <span className="stars" aria-label={`Rated ${value} out of 5 by ${count} ${count === 1 ? 'buyer' : 'buyers'}`}><b>{value}</b> ★ <span>({count})</span></span>
}

export function Qty({ value, max, onChange, name }) {
  const top = Math.min(10, max)
  return (
    <div className="qty" role="group" aria-label={`Quantity of ${name}`}>
      <button type="button" aria-label="One less" disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <output>{value}</output>
      <button type="button" aria-label="One more" disabled={value >= top} onClick={() => onChange(value + 1)}>+</button>
    </div>
  )
}

/** Runs an action once at a time, and keeps its error message. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async (action) => {
    setBusy(true)
    setError('')
    try {
      return await action()
    } catch (e) {
      setError(e.message)
      return undefined
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run, setError }
}

const ICONS = {
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21',
  bag: 'M5 8h14l1 12H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2',
  heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11Z',
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm3.5 5.5-2 5-5 2 2-5 5-2Z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
}
export function Icon({ name, filled }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>
}
