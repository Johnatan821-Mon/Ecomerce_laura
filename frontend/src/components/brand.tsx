import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

/** Cápsula de dos tonos: ilustración de respaldo para productos sin foto. */
export const Capsule = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" aria-hidden className={cn('h-7 w-7', className)}>
    <g transform="rotate(-35 16 16)">
      <rect x="4" y="10" width="24" height="12" rx="6" fill="currentColor" />
      <path d="M16 10h6a6 6 0 0 1 0 12h-6z" fill="#FFC83D" />
    </g>
  </svg>
)

/** Logo del cliente (public/brand, generado con scripts/generar-iconos.py). `light` = versión blanca para fondos oscuros. */
export const Logo = ({ className, light }: { className?: string; light?: boolean }) => (
  <Link
    to="/"
    className={cn('inline-flex shrink-0 items-center', className)}
    aria-label="Healthy Dose, ir al inicio"
  >
    <img
      src={light ? '/brand/logo-claro.png' : '/brand/logo.png'}
      alt=""
      width={233}
      height={144}
      decoding="async"
      className="h-12 w-auto"
    />
  </Link>
)
