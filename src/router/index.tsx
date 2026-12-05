import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { PageLoader } from '@/components/ui/feedback'
import { NotFound, Pending } from '@/features/content/Pending'
import { AccountLayout } from '@/layouts/AccountLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { StoreLayout } from '@/layouts/StoreLayout'
import { AdminRoute, ProtectedRoute } from './guards'

const DesignSystemPage = lazy(() => import('@/features/design-system/DesignSystemPage'))

/** Rutas del plan (§3). Las pantallas pendientes indican en qué fase se construyen. */
export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<Pending title="Inicio" phase={1} />} />
          <Route path="sistema" element={<DesignSystemPage />} />
          <Route path="tienda" element={<Pending title="Tienda" phase={2} />} />
          <Route path="tienda/:categoria" element={<Pending title="Tienda" phase={2} />} />
          <Route path="producto/:slug" element={<Pending title="Producto" phase={2} />} />
          <Route path="carrito" element={<Pending title="Carrito" phase={3} />} />
          <Route path="pedido" element={<Pending title="Datos de envío" phase={3} />} />
          <Route path="pedido/:codigo" element={<Pending title="Seguimiento del pedido" phase={3} />} />
          <Route path="login" element={<Pending title="Ingresar" phase={1} />} />
          <Route path="registro" element={<Pending title="Crear cuenta" phase={1} />} />
          <Route path="recuperar" element={<Pending title="Recuperar contraseña" phase={1} />} />
          <Route path="legal/:pagina" element={<Pending title="Políticas" phase={1} />} />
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
