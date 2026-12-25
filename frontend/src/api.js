const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const TOKEN_KEY = 'haatway-token'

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

async function request(method, path, body) {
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
  // A web page instead of data means VITE_API_URL is not set, so the website is talking to itself.
  if (data === null) throw new Error('The shop server is not connected yet. Please try again later.')
  return data
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body = {}) => request('POST', path, body),
  put: (path, body = {}) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
}

/** Uploaded pictures live on the API server, everything else on the website or elsewhere. */
export const picture = (url) => (url?.startsWith('/api/') ? BASE + url : url || '/favicon.svg')

export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

export const query = (values) => {
  const params = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined && value !== false) params.set(key, value)
  })
  const text = params.toString()
  return text ? `?${text}` : ''
}
