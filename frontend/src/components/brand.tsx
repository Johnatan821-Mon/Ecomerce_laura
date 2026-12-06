import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

/** Cápsula de dos tonos. Marca provisional hasta tener el logo del cliente (plan §8). */
export const Capsule = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" aria-hidden className={cn('h-7 w-7', className)}>
    <g transform="rotate(-35 16 16)">
      <rect x="4" y="10" width="24" height="12" rx="6" fill="currentColor" />
      <path d="M16 10h6a6 6 0 0 1 0 12h-6z" fill="#FFC83D" />
    </g>
  </svg>
)

export const Logo = ({ className, light }: { className?: string; light?: boolean }) => (
  <Link
    to="/"
    className={cn('inline-flex items-center gap-1.5', light ? 'text-white' : 'text-bosque', className)}
    aria-label="Healthy Dose, ir al inicio"
  >
    <Capsule />
    <span className="condensed text-2xl font-black leading-none tracking-tight">Healthy Dose</span>
  </Link>
)
