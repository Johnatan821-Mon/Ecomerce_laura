import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { registerPwa } from './pwa'
import { preloadRoute } from './router/preload'
import { USE_MOCKS } from './utils/constants'
import './index.css'

/** Mientras no exista backend, MSW responde las peticiones a /api en el navegador. */
async function enableMocks() {
  if (!USE_MOCKS) return
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
}

preloadRoute(window.location.pathname)

registerPwa()

enableMocks().then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
)
