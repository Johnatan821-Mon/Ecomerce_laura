import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Logo } from '@/components/brand'
import { CookieBanner } from '@/components/CookieBanner'
import { WhatsAppFab } from '@/components/WhatsAppFab'
import { CartDrawer } from '@/features/cart/CartDrawer'
import { useContent, useSettings } from '@/hooks/queries'
import { cn } from '@/utils/cn'
import { STORE_NAME } from '@/utils/constants'
import { waLink } from '@/utils/whatsapp'
import { StoreHeader } from './StoreHeader'

/** Barra del home: entra desde arriba cuando el hero ya salió de la pantalla. */
function FloatingHeader() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 640)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!show) return null
  return <StoreHeader className="!fixed inset-x-0 animate-drop-in shadow-[0_1px_0_#EEE6F3]" />
}

export function StoreLayout() {
  const { settings } = useSettings()
  const content = useContent()
  // En el home el header va dentro del hero; la barra blanca aparece solo al pasar el hero.
  const isHome = useLocation().pathname === '/'

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      {isHome ? <FloatingHeader /> : <StoreHeader />}

      <main id="contenido" className="flex-1">
        <Outlet />
      </main>

      <footer
        className={cn(
          'bg-tinta text-white',
          // En el home la ola de "Arma tu pedido" entra directo al footer, con los mismos márgenes.
          isHome ? 'mx-2 mb-2 rounded-b-hero md:mx-4 md:mb-4' : 'mt-24 rounded-t-panel',
        )}
      >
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
                  className="font-semibold text-limon underline underline-offset-4"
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
