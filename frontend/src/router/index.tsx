import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/ui/feedback'
import { NotFound } from '@/features/content/Pending'
import { StoreLayout } from '@/layouts/StoreLayout'
import { AdminOnly, AdminRoute, ProtectedRoute } from './guards'

const HomePage = lazy(() => import('@/features/home/HomePage'))

// Cuenta, ingreso y panel no se usan al entrar a la tienda: se descargan solo cuando se visitan.
const accountPages = () => import('@/features/account/AccountPages')
const OrdersPage = lazy(() => accountPages().then((m) => ({ default: m.OrdersPage })))
const OrderDetailPage = lazy(() => accountPages().then((m) => ({ default: m.OrderDetailPage })))
const AddressesPage = lazy(() => accountPages().then((m) => ({ default: m.AddressesPage })))
const FavoritesPage = lazy(() => accountPages().then((m) => ({ default: m.FavoritesPage })))
const ProfilePage = lazy(() => accountPages().then((m) => ({ default: m.ProfilePage })))
const authPages = () => import('@/features/auth/AuthPages')
const LoginPage = lazy(() => authPages().then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => authPages().then((m) => ({ default: m.RegisterPage })))
const RecoverPage = lazy(() => authPages().then((m) => ({ default: m.RecoverPage })))
const ResetPage = lazy(() => authPages().then((m) => ({ default: m.ResetPage })))
const AccountLayout = lazy(() =>
  import('@/layouts/AccountLayout').then((m) => ({ default: m.AccountLayout })),
)
const AdminLayout = lazy(() => import('@/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })))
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

const DashboardPage = lazy(() => import('@/features/admin/DashboardPage'))
const ordersAdmin = () => import('@/features/admin/OrdersAdmin')
const AdminOrders = lazy(() => ordersAdmin().then((m) => ({ default: m.OrdersPage })))
const AdminOrder = lazy(() => ordersAdmin().then((m) => ({ default: m.OrderAdminPage })))
const ManualOrder = lazy(() => ordersAdmin().then((m) => ({ default: m.ManualOrderPage })))
const productsAdmin = () => import('@/features/admin/ProductsAdmin')
const AdminProducts = lazy(() => productsAdmin().then((m) => ({ default: m.ProductsPage })))
const AdminProduct = lazy(() => productsAdmin().then((m) => ({ default: m.ProductEditPage })))
const stockAdmin = () => import('@/features/admin/StockAdmin')
const Inventory = lazy(() => stockAdmin().then((m) => ({ default: m.InventoryPage })))
const Categories = lazy(() => stockAdmin().then((m) => ({ default: m.CategoriesPage })))
const Customers = lazy(() => stockAdmin().then((m) => ({ default: m.CustomersPage })))
const storeAdmin = () => import('@/features/admin/StoreAdmin')
const Content = lazy(() => storeAdmin().then((m) => ({ default: m.ContentPage })))
const Shipping = lazy(() => storeAdmin().then((m) => ({ default: m.ShippingPage })))
const Coupons = lazy(() => storeAdmin().then((m) => ({ default: m.CouponsPage })))
const SettingsAdmin = lazy(() => storeAdmin().then((m) => ({ default: m.SettingsPage })))
const Reports = lazy(() => storeAdmin().then((m) => ({ default: m.ReportsPage })))
const Users = lazy(() => storeAdmin().then((m) => ({ default: m.UsersPage })))

const only = (el: React.ReactNode) => <AdminOnly>{el}</AdminOnly>

function ScrollToTop() {
  const { pathname } = useLocation()
  // Con llaves: en Chrome reciente scrollTo devuelve una promesa, y React tomaría eso como limpieza del efecto.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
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
          <Route path="restablecer" element={<ResetPage />} />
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
          <Route index element={<DashboardPage />} />
          <Route path="pedidos" element={<AdminOrders />} />
          <Route path="pedidos/nuevo" element={<ManualOrder />} />
          <Route path="pedidos/:codigo" element={<AdminOrder />} />
          <Route path="productos" element={<AdminProducts />} />
          <Route path="productos/:id" element={<AdminProduct />} />
          <Route path="inventario" element={<Inventory />} />
          <Route path="clientes" element={<Customers />} />
          <Route path="categorias" element={only(<Categories />)} />
          <Route path="contenido" element={only(<Content />)} />
          <Route path="envios" element={only(<Shipping />)} />
          <Route path="cupones" element={only(<Coupons />)} />
          <Route path="reportes" element={only(<Reports />)} />
          <Route path="usuarios" element={only(<Users />)} />
          <Route path="configuracion" element={only(<SettingsAdmin />)} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
