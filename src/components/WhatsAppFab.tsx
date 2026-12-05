import { useLocation } from 'react-router-dom'
import { useSettings } from '@/hooks/queries'
import { waLink } from '@/utils/whatsapp'

export const WhatsAppIcon = ({ className = 'h-6 w-6' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
  </svg>
)

/** Botón flotante. Se oculta en el checkout y en la ficha móvil, donde ya hay un botón fijo abajo. */
export function WhatsAppFab() {
  const { settings } = useSettings()
  const { pathname } = useLocation()
  if (pathname.startsWith('/pedido') || pathname.startsWith('/carrito')) return null
  const onProduct = pathname.startsWith('/producto/')
  return (
    <a
      href={waLink('Hola Healthy Dose, tengo una pregunta.', settings.whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp (se abre en una pestaña nueva)"
      className={`fixed bottom-5 right-5 z-30 h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg hover:bg-whatsapp-dark ${onProduct ? 'hidden md:flex' : 'flex'}`}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  )
}
