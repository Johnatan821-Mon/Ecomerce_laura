import { Heart, Menu, ShoppingBag, User } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Logo } from '@/components/brand'
import { CookieBanner } from '@/components/CookieBanner'
import { Drawer } from '@/components/ui/overlay'
import { WhatsAppFab } from '@/components/WhatsAppFab'
import { CartDrawer } from '@/features/cart/CartDrawer'
import { useCategories, useContent, useSettings } from '@/hooks/queries'
import { useAuthActions } from '@/hooks/useAuthActions'
import { useAuth } from '@/store/auth'
import { cartCount, useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { cn } from '@/utils/cn'
import { STORE_NAME } from '@/utils/constants'
import { waLink } from '@/utils/whatsapp'

const iconBtn =
  'relative flex h-11 w-11 items-center justify-center rounded-full bg-[#F4EEF8] text-tinta hover:bg-tinta hover:text-white'

export function StoreLayout() {
  const count = useCart((s) => cartCount(s.lines))
  const setCartOpen = useUi((s) => s.setCartOpen)
  const user = useAuth((s) => s.user)
  const { logout } = useAuthActions()
  const { settings } = useSettings()
  const content = useContent()
  const categories = useCategories()
  const [menu, setMenu] = useState(false)

  const nav = [
    { to: '/tienda', label: 'Tienda' },
    ...(categories.data ?? []).slice(0, 3).map((c) => ({ to: `/tienda/${c.slug}`, label: c.name })),
  ]
  const accountHref = user && user.role !== 'CLIENTE' ? '/admin' : '/mi-cuenta'

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-40 bg-white/90 text-tinta backdrop-blur-md">
        <div className="container flex h-[72px] items-center gap-2 md:gap-4">
          <button
            type="button"
            className={cn(iconBtn, 'lg:hidden')}
            onClick={() => setMenu(true)}
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <Logo />
          <nav aria-label="Principal" className="ml-6 hidden gap-1 rounded-full bg-[#F4EEF8] p-[5px] lg:flex">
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
          <div className="ml-auto flex items-center gap-1.5">
            <Link
              to="/seguir-pedido"
              className="mr-2 hidden whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold hover:bg-[#F4EEF8] md:block"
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

      <main id="contenido" className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-24 rounded-t-panel bg-bosque text-white">
        <div className="container grid gap-10 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo light />
            <p className="mt-3 max-w-sm text-white/75">
              Productos de bienestar con envío a todo Colombia. Pides por WhatsApp y te confirmamos pago y
              envío.
            </p>
          </div>
          <div>
            <h2 className="text-xl">Atención</h2>
            <ul className="mt-2 space-y-1 text-white/75">
              <li>{settings.hours}</li>
              {settings.phone && <li>{settings.phone}</li>}
              {settings.email && (
                <li>
                  <a href={`mailto:${settings.email}`} className="hover:text-white hover:underline">
                    {settings.email}
                  </a>
                </li>
              )}
              <li>
                <a
                  className="font-semibold text-white underline underline-offset-4"
                  href={waLink('Hola Healthy Dose, tengo una pregunta.', settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Escríbenos por WhatsApp
                </a>
              </li>
              {[
                ['Instagram', settings.instagram],
                ['Facebook', settings.facebook],
                ['TikTok', settings.tiktok],
              ]
                .filter(([, href]) => href)
                .map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white hover:underline"
                    >
                      {label}
                    </a>
                  </li>
                ))}
            </ul>
          </div>
          <nav aria-label="Políticas">
            <h2 className="text-xl">Políticas</h2>
            <ul className="mt-2 space-y-1 text-white/75">
              {content.data?.legal.map((l) => (
                <li key={l.slug}>
                  <Link to={`/legal/${l.slug}`} className="hover:text-white hover:underline">
                    {l.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/seguir-pedido" className="hover:text-white hover:underline">
                  Seguir mi pedido
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <p className="container border-t border-white/15 py-5 text-sm text-white/60">
          © {new Date().getFullYear()} {STORE_NAME}. Los productos no reemplazan una alimentación balanceada
          ni la consulta médica.
        </p>
      </footer>

      <CartDrawer />
      <WhatsAppFab />
      <CookieBanner />
    </div>
  )
}
