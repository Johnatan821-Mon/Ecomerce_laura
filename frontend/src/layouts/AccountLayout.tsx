import { NavLink, Outlet } from 'react-router-dom'
import { useAuthActions } from '@/hooks/useAuthActions'
import { useAuth } from '@/store/auth'
import { cn } from '@/utils/cn'

const links = [
  { to: '/mi-cuenta', label: 'Mis pedidos', end: true },
  { to: '/mi-cuenta/direcciones', label: 'Direcciones' },
  { to: '/mi-cuenta/favoritos', label: 'Favoritos' },
  { to: '/mi-cuenta/perfil', label: 'Datos personales' },
]

export function AccountLayout() {
  const user = useAuth((s) => s.user)
  const { logout } = useAuthActions()
  return (
    <div className="container grid gap-8 py-10 md:grid-cols-[14rem_1fr]">
      <div>
        <p className="mb-3 hidden text-sm text-bosque/70 md:block">Hola, {user?.name.split(' ')[0]}</p>
        <nav aria-label="Mi cuenta" className="flex gap-2 overflow-x-auto md:flex-col">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-full px-4 py-2 font-semibold',
                  isActive ? 'bg-bosque text-white' : 'hover:bg-menta',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={logout}
            className="whitespace-nowrap rounded-full px-4 py-2 text-left font-semibold text-alerta hover:bg-alerta-soft"
          >
            Cerrar sesión
          </button>
        </nav>
      </div>
      <section className="min-w-0">
        <Outlet />
      </section>
    </div>
  )
}
