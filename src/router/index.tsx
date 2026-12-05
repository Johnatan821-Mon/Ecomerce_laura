import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/ui/feedback'
import { LoginPage, RecoverPage, RegisterPage } from '@/features/auth/AuthPages'
import { NotFound, Pending } from '@/features/content/Pending'
import { AccountLayout } from '@/layouts/AccountLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { StoreLayout } from '@/layouts/StoreLayout'
import { AdminRoute, ProtectedRoute } from './guards'

const HomePage = lazy(() => import('@/features/home/HomePage'))
const CatalogPage = lazy(() => import('@/features/catalog/CatalogPage'))
const ProductPage = lazy(() => import('@/features/catalog/ProductPage'))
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
          <Route path="carrito" element={<Pending title="Carrito" phase={3} />} />
          <Route path="pedido" element={<Pending title="Datos de envío" phase={3} />} />
          <Route path="pedido/:codigo" element={<Pending title="Seguimiento del pedido" phase={3} />} />
          <Route path="seguir-pedido" element={<Pending title="Seguir pedido" phase={3} />} />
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
            <Route index element={<Pending title="Mis pedidos" phase={4} />} />
            <Route path="direcciones" element={<Pending title="Direcciones" phase={4} />} />
            <Route path="favoritos" element={<Pending title="Favoritos" phase={4} />} />
            <Route path="perfil" element={<Pending title="Datos personales" phase={4} />} />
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
