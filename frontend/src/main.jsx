import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/hanken-grotesk'
import '@fontsource/marcellus'
import './styles.css'
import App from './App.jsx'
import ErrorScreen from './components/ErrorScreen.jsx'
import { StoreProvider } from './store.jsx'

// Makes the site installable and keeps it opening on a weak connection.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorScreen>
      <BrowserRouter>
        <StoreProvider>
          <App />
        </StoreProvider>
      </BrowserRouter>
    </ErrorScreen>
  </StrictMode>,
)
