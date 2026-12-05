import { NavLink, Outlet } from 'react-router-dom'
import { Logo } from '@/components/brand'
import { cn } from '@/utils/cn'

const links = [
  { to: '/admin', label: 'Resumen', end: true },
  { to: '/admin/pedidos', label: 'Pedidos' },
  { to: '/admin/productos', label: 'Productos' },
  { to: '/admin/inventario', label: 'Inventario' },
  { to: '/admin/clientes', label: 'Clientes' },
  { to: '/admin/configuracion', label: 'Configuración' },
]

export function AdminLayout() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <a href="#admin" className="skip-link">
        Saltar al contenido
      </a>
      <aside className="bg-bosque p-4 text-white md:w-60 md:shrink-0">
        <Logo light />
        <nav aria-label="Panel" className="mt-6 flex gap-1 overflow-x-auto md:flex-col">
          {links.map((l) => (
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
      </aside>
      <main id="admin" className="flex-1 p-6 md:p-10">
        <Outlet />
      </main>
    </div>
  )
}
