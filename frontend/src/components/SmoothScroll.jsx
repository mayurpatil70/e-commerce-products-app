import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'

let lenis = null
const positions = new Map()

function jump(top) {
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(top, { immediate: true, force: true })
  } else {
    window.scrollTo(0, top)
  }
}

/** Smooth wheel scrolling. Phones keep their own native scrolling, which is already smooth. */
export default function SmoothScroll() {
  const { key, pathname } = useLocation()
  const how = useNavigationType()

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    lenis = new Lenis({ autoRaf: true, lerp: 0.12, allowNestedScroll: true, stopInertiaOnNavigate: true })
    return () => {
      lenis.destroy()
      lenis = null
    }
  }, [])

  useEffect(() => {
    const remember = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [key])

  // A new page opens at the top. Going back returns to where the customer was.
  useEffect(() => {
    const saved = how === 'POP' ? positions.get(key) : 0
    if (!saved) {
      jump(0)
      return undefined
    }
    let tries = 0
    let timer
    const restore = () => {
      jump(saved)
      if (Math.abs(window.scrollY - saved) > 4 && tries++ < 20) timer = setTimeout(restore, 50)
    }
    restore()
    return () => clearTimeout(timer)
    // Filters change the address but not the page, so only the path matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return null
}
