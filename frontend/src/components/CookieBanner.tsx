import { Link } from 'react-router-dom'
import { useUi } from '@/store/ui'
import { Button } from './ui/button'

/** La tienda solo usa almacenamiento propio (carrito, favoritos, preferencias); no hay analítica todavía. */
export function CookieBanner() {
  const { cookiesAccepted, setCookies } = useUi()
  if (cookiesAccepted !== null) return null
  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-3xl flex-col gap-3 rounded-card border-2 border-bosque bg-white p-4 shadow-[6px_6px_0_#123D2D] md:flex-row md:items-center"
    >
      <p className="flex-1 text-sm">
        Guardamos tu carrito y favoritos en este navegador. Si aceptas, también podremos medir visitas de
        forma anónima.{' '}
        <Link to="/legal/privacidad" className="link">
          Tratamiento de datos
        </Link>
      </p>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setCookies(false)}>
          Solo necesarias
        </Button>
        <Button size="sm" onClick={() => setCookies(true)}>
          Aceptar
        </Button>
      </div>
    </div>
  )
}
