/* Service worker de la PWA de Healthy Dose.
 *
 * - Páginas: primero la red; sin conexión, la última copia guardada o /offline.html.
 * - /assets/* (nombre con hash): de la caché si ya está; si no, de la red y se guarda.
 * - Iconos, logo y fuentes: se sirve lo guardado y se refresca en segundo plano.
 * - La API (/api y cualquier otro dominio que no sea fuentes) nunca se guarda: precios,
 *   stock y pedidos siempre llegan frescos.
 *
 * Se registra solo en producción sin mocks (ver src/pwa.ts): MSW usa su propio service
 * worker con el mismo alcance "/" y solo puede haber uno.
 */
const VERSION = 'hd-v1'
const SHELL = `${VERSION}-shell`
const RUNTIME = `${VERSION}-runtime`
const MAX_RUNTIME = 80

const PRECACHE = [
  '/',
  '/offline.html',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/icons/icon-192.png',
  '/brand/logo.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i])
}

async function put(cacheName, request, response) {
  if (!response || !response.ok || response.type === 'opaqueredirect') return
  const cache = await caches.open(cacheName)
  await cache.put(request, response)
  trim(cacheName, MAX_RUNTIME)
}

async function networkFirstPage(request) {
  try {
    const response = await fetch(request)
    put(RUNTIME, request, response.clone())
    return response
  } catch {
    return (
      (await caches.match(request)) ||
      (await caches.match('/', { cacheName: SHELL })) ||
      (await caches.match('/offline.html'))
    )
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  const response = await fetch(request)
  put(RUNTIME, request, response.clone())
  return response
}

async function staleWhileRevalidate(request) {
  const cached = await caches.match(request)
  const network = fetch(request)
    .then((response) => {
      put(RUNTIME, request, response.clone())
      return response
    })
    .catch(() => cached)
  return cached || network
}

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']
const STATIC = /\.(?:png|jpe?g|webp|avif|svg|ico|woff2?)$/

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request))
    return
  }
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/') || url.pathname === '/sw.js') return

  if (request.mode === 'navigate') {
    // El panel siempre de la red: no tiene sentido mostrar datos de gestión viejos.
    if (url.pathname.startsWith('/admin')) return
    event.respondWith(networkFirstPage(request))
    return
  }
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request))
    return
  }
  if (STATIC.test(url.pathname) || url.pathname === '/manifest.webmanifest') {
    event.respondWith(staleWhileRevalidate(request))
  }
})
