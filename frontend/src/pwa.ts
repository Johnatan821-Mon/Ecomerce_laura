import { USE_MOCKS } from './utils/constants'

/**
 * Registra el service worker de la PWA (public/sw.js).
 *
 * Solo en producción y sin mocks: MSW registra su propio worker con alcance "/" y el navegador
 * admite uno por alcance (al registrarse MSW, reemplaza al de la PWA si quedó de antes).
 */
export function registerPwa() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD || USE_MOCKS) return
  const register = () =>
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sin service worker la tienda funciona igual; solo se pierde el modo sin conexión.
    })
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}
