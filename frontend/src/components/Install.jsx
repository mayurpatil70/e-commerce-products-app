import { useState, useSyncExternalStore } from 'react'

// Chrome and Edge offer an install window. iPhones do not, so there we explain the steps.
let offer = null
const listeners = new Set()
const tell = () => listeners.forEach((fn) => fn())
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  offer = e
  tell()
})
window.addEventListener('appinstalled', () => {
  offer = null
  tell()
})
const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const installed = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

export default function Install() {
  const ready = useSyncExternalStore(subscribe, () => offer)
  const [open, setOpen] = useState(false)
  if (installed()) return null
  const click = async () => {
    if (!ready) return setOpen(true)
    await ready.prompt()
    offer = null
    return tell()
  }
  return (
    <section className="summary install">
      <h2>Use it like an app</h2>
      <p>Put the shop on your Home Screen. It opens full screen, without the browser bar.</p>
      {open
        ? <p role="status">{iphone ? 'In Safari, tap the Share button, then Add to Home Screen.' : 'Open your browser menu, then choose Install app or Add to Home screen.'}</p>
        : <button className="btn" onClick={click}>Install app</button>}
    </section>
  )
}
