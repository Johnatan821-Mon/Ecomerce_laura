/**
 * Descarga el código de la página de entrada mientras arranca la app (y, sin backend, los mocks).
 * Sin esto la página se pide recién cuando React monta la ruta: una espera en cadena que retrasa el LCP.
 * Vite reutiliza el mismo módulo, así que el `lazy()` del router lo encuentra ya cargado.
 */
const ROUTES: [RegExp, () => Promise<unknown>][] = [
  [/^\/$/, () => import('@/features/home/HomePage')],
  [/^\/producto\/[^/]+\/?$/, () => import('@/features/catalog/ProductPage')],
  [/^\/tienda(\/[^/]+)?\/?$/, () => import('@/features/catalog/CatalogPage')],
  [/^\/carrito\/?$/, () => import('@/features/cart/CartPage')],
  [/^\/pedido\/?$/, () => import('@/features/checkout/CheckoutPage')],
]

export function preloadRoute(pathname: string) {
  const match = ROUTES.find(([re]) => re.test(pathname))
  // Si falla, el lazy() del router reintenta y muestra el error; aquí no hay nada que hacer.
  match?.[1]().catch(() => {})
}
