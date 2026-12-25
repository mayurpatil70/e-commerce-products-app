import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/baloo-2'
import '@fontsource/mukta/400.css'
import '@fontsource/mukta/600.css'
import './styles.css'
import App from './App.jsx'
import ErrorScreen from './components/ErrorScreen.jsx'
import { StoreProvider } from './store.jsx'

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
