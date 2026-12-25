const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const TOKEN_KEY = 'mizaat-token'

export const storage = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key)
      return value === null ? fallback : JSON.parse(value)
    } catch {
      return fallback
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Private browsing can block storage. The site still works until the page is closed.
    }
  },
}

let token = storage.get(TOKEN_KEY, '')
let onSignedOut = () => {}

export const session = {
  exists: () => Boolean(token),
  set(value) {
    token = value
    storage.set(TOKEN_KEY, value)
  },
  whenEnded(fn) {
    onSignedOut = fn
  },
}

// Without VITE_API_URL the API must be on this same address. If nothing there answers like an API,
// it is not hosted yet, and the demo shop takes over. A real API that is down never triggers this.
let demo = false
const fromDemo = async (...call) => (await import('./demo.js')).answer(...call)

async function request(method, path, body) {
  if (demo) return fromDemo(method, path, body)
  const isPicture = body instanceof Blob
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = isPicture ? body.type : 'application/json'
  let response
  try {
    response = await fetch(`${BASE}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isPicture ? body : JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  const isJson = response.headers.get('content-type')?.includes('json')
  if (!BASE && !isJson && [200, 404, 405].includes(response.status)) {
    demo = true
    return fromDemo(method, path, body)
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && token) {
      session.set('')
      onSignedOut()
    }
    const error = new Error(data?.message || (response.status === 404 ? 'We could not find that.' : 'Something went wrong on our side. Try again in a minute.'))
    error.status = response.status
    throw error
  }
  if (data === null) throw new Error('The shop server gave an answer we could not read. Check that VITE_API_URL is the address of the API.')
  return data
}

// Catalogue pages are kept for a minute, so going back to a list is instant.
const KEEP_MS = 60_000
const KEEPABLE = /^\/(products|tours|sizes|offers|categories)/
const kept = new Map()

function change(method) {
  return (path, body) => {
    if (path !== '/cart/quote') kept.clear()
    return request(method, path, body)
  }
}

export const api = {
  get(path) {
    if (!KEEPABLE.test(path)) return request('GET', path)
    const found = kept.get(path)
    if (found && Date.now() - found.at < KEEP_MS) return found.answer
    const answer = request('GET', path)
    kept.set(path, { at: Date.now(), answer })
    answer.catch(() => kept.delete(path))
    return answer
  },
  post: (path, body = {}) => change('POST')(path, body),
  put: (path, body = {}) => change('PUT')(path, body),
  delete: (path) => change('DELETE')(path),
  forget: () => kept.clear(),
}

/** The address of a picture at a given width. Unsplash resizes and compresses its photos for us. */
export function photo(url, width, ratio) {
  if (!url) return '/favicon.svg'
  if (url.startsWith('/api/')) return BASE + url
  if (!url.startsWith('https://images.unsplash.com/')) return url
  const height = ratio ? `&h=${Math.round(width * ratio)}` : ''
  return `${url}${url.includes('?') ? '&' : '?'}auto=format&fit=crop&q=75&w=${width}${height}`
}

/** Small previews in lists and carts. */
export const picture = (url) => photo(url, 240, 1.25)

export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

export const query = (values) => {
  const params = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined && value !== false) params.set(key, value)
  })
  const text = params.toString()
  return text ? `?${text}` : ''
}
