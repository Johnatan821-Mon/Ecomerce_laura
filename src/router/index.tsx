import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/ui/feedback'
import {
  AddressesPage,
  FavoritesPage,
  OrderDetailPage,
  OrdersPage,
  ProfilePage,
} from '@/features/account/AccountPages'
import { LoginPage, RecoverPage, RegisterPage } from '@/features/auth/AuthPages'
import { NotFound, Pending } from '@/features/content/Pending'
import { AccountLayout } from '@/layouts/AccountLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { StoreLayout } from '@/layouts/StoreLayout'
import { AdminRoute, ProtectedRoute } from './guards'

const HomePage = lazy(() => import('@/features/home/HomePage'))
const CatalogPage = lazy(() => import('@/features/catalog/CatalogPage'))
const ProductPage = lazy(() => import('@/features/catalog/ProductPage'))
const CartPage = lazy(() => import('@/features/cart/CartPage'))
const CheckoutPage = lazy(() => import('@/features/checkout/CheckoutPage'))
const OrderStatusPage = lazy(() => import('@/features/orders/OrderStatusPage'))
const TrackPage = lazy(() =>
  import('@/features/orders/OrderStatusPage').then((m) => ({ default: m.TrackPage })),
)
const LegalPage = lazy(() => import('@/features/content/LegalPage'))
const DesignSystemPage = lazy(() => import('@/features/design-system/DesignSystemPage'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])
  return null
}

/** Rutas del plan (§3). */
export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ScrollToTop />
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="sistema" element={<DesignSystemPage />} />
          <Route path="tienda" element={<CatalogPage />} />
          <Route path="tienda/:categoria" element={<CatalogPage />} />
          <Route path="producto/:slug" element={<ProductPage />} />
          <Route path="carrito" element={<CartPage />} />
          <Route path="pedido" element={<CheckoutPage />} />
          <Route path="pedido/:codigo" element={<OrderStatusPage />} />
          <Route path="seguir-pedido" element={<TrackPage />} />
          <Route path="favoritos" element={<FavoritesPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="registro" element={<RegisterPage />} />
          <Route path="recuperar" element={<RecoverPage />} />
          <Route path="legal/:pagina" element={<LegalPage />} />
          <Route
            path="mi-cuenta"
            element={
              <ProtectedRoute>
                <AccountLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OrdersPage />} />
            <Route path="pedidos/:codigo" element={<OrderDetailPage />} />
            <Route path="direcciones" element={<AddressesPage />} />
            <Route path="favoritos" element={<FavoritesPage />} />
            <Route path="perfil" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Pending title="Resumen" phase={5} />} />
          <Route path="*" element={<Pending title="Panel administrativo" phase={5} />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
