import { ExternalLink, LogOut } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Logo } from '@/components/brand'
import { useAuthActions } from '@/hooks/useAuthActions'
import { useAuth } from '@/store/auth'
import { cn } from '@/utils/cn'

/** `staff`: también lo ve el vendedor. El servidor aplica la misma regla. */
const links = [
  { to: '/admin', label: 'Resumen', end: true, staff: true },
  { to: '/admin/pedidos', label: 'Pedidos', staff: true },
  { to: '/admin/inventario', label: 'Inventario', staff: true },
  { to: '/admin/clientes', label: 'Clientes', staff: true },
  { to: '/admin/productos', label: 'Productos', staff: true },
  { to: '/admin/categorias', label: 'Categorías' },
  { to: '/admin/contenido', label: 'Contenido' },
  { to: '/admin/envios', label: 'Envíos' },
  { to: '/admin/cupones', label: 'Cupones' },
  { to: '/admin/reportes', label: 'Reportes' },
  { to: '/admin/usuarios', label: 'Usuarios' },
  { to: '/admin/configuracion', label: 'Configuración' },
]

export function AdminLayout() {
  const user = useAuth((s) => s.user)
  const { logout } = useAuthActions()
  const isAdmin = user?.role === 'ADMIN'
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <a href="#admin" className="skip-link">
        Saltar al contenido
      </a>
      <aside className="bg-bosque p-4 text-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col">
        {/* El logo ya es un enlace al inicio de la tienda; envolverlo en otro dejaba un <a> dentro de otro. */}
        <Logo light />
        <nav aria-label="Panel" className="mt-6 flex gap-1 overflow-x-auto md:flex-col md:overflow-y-auto">
          {links
            .filter((l) => isAdmin || l.staff)
            .map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full px-4 py-2 font-semibold',
                    isActive ? 'bg-capsula text-bosque' : 'hover:bg-white/10',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
        </nav>
        <div className="mt-4 hidden border-t border-white/20 pt-4 text-sm md:mt-auto md:block">
          <p className="font-bold">{user?.name}</p>
          <p className="text-white/70">{isAdmin ? 'Administrador' : 'Vendedor'}</p>
          <div className="mt-3 flex flex-col gap-1">
            <Link to="/" className="flex items-center gap-2 rounded-full px-2 py-1 hover:bg-white/10">
              <ExternalLink className="h-4 w-4" aria-hidden /> Ver tienda
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="flex items-center gap-2 rounded-full px-2 py-1 text-left hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" aria-hidden /> Cerrar sesión
            </button>
          </div>
        </div>
      </aside>
      <main id="admin" className="min-w-0 flex-1 p-6 md:p-10">
        <Outlet />
      </main>
    </div>
  )
}
