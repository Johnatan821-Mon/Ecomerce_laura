import { Heart, Menu, ShoppingBag, User } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Logo } from '@/components/brand'
import { Drawer } from '@/components/ui/overlay'
import { useCategories } from '@/hooks/queries'
import { useAuthActions } from '@/hooks/useAuthActions'
import { useAuth } from '@/store/auth'
import { cartCount, useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { cn } from '@/utils/cn'

/**
 * Header de la tienda.
 * - `bar`: barra blanca fija arriba (todas las páginas; en el home aparece al pasar el hero).
 * - `hero`: integrado dentro del hero de color del home, como en el diseño: logo claro, menú en
 *   píldora blanca y botones redondos blancos.
 */
export function StoreHeader({
  variant = 'bar',
  className,
}: {
  variant?: 'bar' | 'hero'
  className?: string
}) {
  const count = useCart((s) => cartCount(s.lines))
  const setCartOpen = useUi((s) => s.setCartOpen)
  const user = useAuth((s) => s.user)
  const { logout } = useAuthActions()
  const categories = useCategories()
  const [menu, setMenu] = useState(false)
  const hero = variant === 'hero'

  const nav = [
    { to: '/tienda', label: 'Tienda' },
    ...(categories.data ?? []).slice(0, 3).map((c) => ({ to: `/tienda/${c.slug}`, label: c.name })),
  ]
  const accountHref = user && user.role !== 'CLIENTE' ? '/admin' : '/mi-cuenta'
  const iconBtn = cn(
    'relative flex h-11 w-11 items-center justify-center rounded-full text-tinta',
    hero ? 'bg-white hover:bg-crema' : 'bg-[#F4EEF8] hover:bg-tinta hover:text-white',
  )

  return (
    <>
      <header
        className={cn(
          hero ? 'relative z-[3] text-white' : 'sticky top-0 z-40 bg-white/90 text-tinta backdrop-blur-md',
          className,
        )}
      >
        <div className={cn('flex h-[72px] items-center gap-2 md:gap-4', !hero && 'container')}>
          <button
            type="button"
            className={cn(iconBtn, 'lg:hidden')}
            onClick={() => setMenu(true)}
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <Logo light={hero} className={hero ? '[&_img]:h-[54px]' : undefined} />
          <nav
            aria-label="Principal"
            className={cn(
              'hidden gap-1 rounded-full p-[5px] lg:flex',
              hero ? 'mx-auto bg-white' : 'ml-6 bg-[#F4EEF8]',
            )}
          >
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full px-[18px] py-2 text-sm font-semibold',
                    isActive ? 'bg-tinta text-white' : 'text-tinta hover:bg-white',
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className={cn('flex items-center gap-1.5', !hero && 'ml-auto', hero && 'ml-auto lg:ml-0')}>
            <Link
              to="/seguir-pedido"
              className={cn(
                'mr-2 hidden whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold md:block',
                hero ? 'hover:bg-white/15' : 'hover:bg-[#F4EEF8]',
              )}
            >
              Seguir pedido
            </Link>
            <Link to="/favoritos" className={cn(iconBtn, 'hidden sm:flex')} aria-label="Favoritos">
              <Heart className="h-5 w-5" aria-hidden />
            </Link>
            <Link
              to={accountHref}
              className={iconBtn}
              aria-label={user ? `Mi cuenta (${user.name})` : 'Ingresar'}
            >
              <User className="h-5 w-5" aria-hidden />
              {user && (
                <span
                  className="absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-whatsapp ring-2 ring-white"
                  aria-hidden
                />
              )}
            </Link>
            <button
              type="button"
              className={iconBtn}
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir carrito, ${count} ${count === 1 ? 'producto' : 'productos'}`}
            >
              <ShoppingBag className="h-5 w-5" aria-hidden />
              {count > 0 && (
                <span
                  key={count}
                  className="num absolute -right-0.5 -top-0.5 flex h-5 min-w-5 animate-pop-in items-center justify-center rounded-full bg-capsula px-1 text-xs font-extrabold text-bosque"
                  aria-hidden
                >
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <Drawer open={menu} onOpenChange={setMenu} title="Menú" width="sm">
        <nav aria-label="Menú móvil" className="flex flex-col">
          {[
            ...nav,
            ...(categories.data ?? []).slice(3).map((c) => ({ to: `/tienda/${c.slug}`, label: c.name })),
            { to: '/seguir-pedido', label: 'Seguir pedido' },
            { to: accountHref, label: user ? 'Mi cuenta' : 'Ingresar' },
            { to: '/favoritos', label: 'Favoritos' },
          ].map((n) => (
            <Link
              key={n.to + n.label}
              to={n.to}
              onClick={() => setMenu(false)}
              className="border-b border-line py-3 text-lg font-semibold"
            >
              {n.label}
            </Link>
          ))}
          {user && (
            <button
              type="button"
              onClick={() => {
                setMenu(false)
                logout()
              }}
              className="py-3 text-left text-lg font-semibold text-alerta"
            >
              Cerrar sesión
            </button>
          )}
        </nav>
      </Drawer>
    </>
  )
}
