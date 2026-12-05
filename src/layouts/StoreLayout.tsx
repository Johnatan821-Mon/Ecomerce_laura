import { Heart, Menu, ShoppingBag, User } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Logo } from '@/components/brand'
import { Drawer } from '@/components/ui/overlay'
import { CartDrawer } from '@/features/cart/CartDrawer'
import { cartCount, useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { cn } from '@/utils/cn'
import { STORE_NAME, SUPPORT_HOURS } from '@/utils/constants'
import { waLink } from '@/utils/whatsapp'

const nav = [
  { to: '/tienda', label: 'Tienda' },
  { to: '/tienda/vitaminas', label: 'Vitaminas' },
  { to: '/tienda/proteina-y-deporte', label: 'Proteína y deporte' },
  { to: '/tienda/snacks-saludables', label: 'Snacks' },
]

const legal = [
  { to: '/legal/terminos', label: 'Términos y condiciones' },
  { to: '/legal/privacidad', label: 'Tratamiento de datos' },
  { to: '/legal/envios', label: 'Envíos' },
  { to: '/legal/cambios-y-devoluciones', label: 'Cambios y devoluciones' },
]

const iconBtn = 'relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-menta'

export function StoreLayout() {
  const count = useCart((s) => cartCount(s.lines))
  const setCartOpen = useUi((s) => s.setCartOpen)
  const [menu, setMenu] = useState(false)

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-40 border-b-2 border-bosque bg-papel/95 backdrop-blur">
        <div className="container flex h-16 items-center gap-4">
          <button
            type="button"
            className={cn(iconBtn, 'md:hidden')}
            onClick={() => setMenu(true)}
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <Logo />
          <nav aria-label="Principal" className="ml-6 hidden gap-6 md:flex">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end
                className={({ isActive }) =>
                  cn(
                    'border-b-2 py-1 font-semibold',
                    isActive ? 'border-bosque' : 'border-transparent hover:border-line',
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Link to="/mi-cuenta/favoritos" className={cn(iconBtn, 'hidden sm:flex')} aria-label="Favoritos">
              <Heart className="h-5 w-5" aria-hidden />
            </Link>
            <Link to="/mi-cuenta" className={iconBtn} aria-label="Mi cuenta">
              <User className="h-5 w-5" aria-hidden />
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
            { to: '/mi-cuenta', label: 'Mi cuenta' },
            { to: '/mi-cuenta/favoritos', label: 'Favoritos' },
          ].map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setMenu(false)}
              className="border-b border-line py-3 text-lg font-semibold"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </Drawer>

      <main id="contenido" className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 bg-bosque text-white">
        <div className="container grid gap-10 py-12 md:grid-cols-3">
          <div>
            <Logo light />
            <p className="mt-3 max-w-xs text-white/75">
              Productos de bienestar con envío a todo Colombia. Pides por WhatsApp y te confirmamos pago y
              envío.
            </p>
          </div>
          <div>
            <h2 className="text-xl">Atención</h2>
            <p className="mt-2 text-white/75">{SUPPORT_HOURS}</p>
            <a
              className="mt-1 inline-block font-semibold underline underline-offset-4"
              href={waLink('Hola, tengo una pregunta')}
            >
              Escríbenos por WhatsApp
            </a>
          </div>
          <nav aria-label="Políticas">
            <h2 className="text-xl">Políticas</h2>
            <ul className="mt-2 space-y-1 text-white/75">
              {legal.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="container border-t border-white/15 py-5 text-sm text-white/60">
          © {new Date().getFullYear()} {STORE_NAME}
        </p>
      </footer>

      <CartDrawer />
    </div>
  )
}
