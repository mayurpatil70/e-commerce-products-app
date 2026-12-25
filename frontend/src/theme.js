import { useSyncExternalStore } from 'react'

// 'auto' follows the phone or computer. index.html applies the saved choice before the page is drawn.
const KEY = 'mizaat-theme'
const system = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set()

function read() {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'auto'
  } catch {
    return 'auto'
  }
}

let choice = read()
const shown = () => (choice === 'auto' ? (system.matches ? 'dark' : 'light') : choice)

function apply() {
  const theme = shown()
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#121212' : '#ffffff'
  listeners.forEach((tell) => tell())
}
system.addEventListener('change', apply)
apply()

export function setTheme(next) {
  choice = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // The choice still works until the page is closed.
  }
  apply()
}

const subscribe = (tell) => {
  listeners.add(tell)
  return () => listeners.delete(tell)
}
export const useTheme = () => ({
  choice: useSyncExternalStore(subscribe, () => choice),
  shown: useSyncExternalStore(subscribe, shown),
})
