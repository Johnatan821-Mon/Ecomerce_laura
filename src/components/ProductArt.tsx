import type { Dose } from '@/utils/dose'

/**
 * Envase ilustrado mientras el cliente entrega fotos (plan §8). La forma sale de la categoría y el color del
 * objetivo, así el catálogo se lee igual que con fotos: tipo de producto y para qué sirve, de un vistazo.
 */
type Shape = 'bottle' | 'tub' | 'pouch' | 'can' | 'tube'

const SHAPE: Record<string, Shape> = {
  vitaminas: 'bottle',
  suplementos: 'bottle',
  'proteina-y-deporte': 'tub',
  'snacks-saludables': 'pouch',
  'bebidas-e-infusiones': 'can',
  'cuidado-personal-natural': 'tube',
}

const INK = '#123D2D'

/** Parte el nombre en dos líneas equilibradas. */
function lines(name: string): string[] {
  const words = name.split(/\s+/)
  if (name.length <= 11 || words.length === 1) return [name]
  let best = [name]
  let diff = Infinity
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ')
    const b = words.slice(i).join(' ')
    const d = Math.abs(a.length - b.length)
    if (d < diff) {
      diff = d
      best = [a, b]
    }
  }
  return best
}

function Label({
  name,
  brand,
  x,
  y,
  w,
  h,
  color = INK,
}: {
  name: string
  brand: string
  x: number
  y: number
  w: number
  h: number
  color?: string
}) {
  const ls = lines(name)
  const longest = Math.max(...ls.map((l) => l.length))
  // Archivo negro al 112 % mide ~0,8 em por carácter; el texto nunca pasa del ancho ni del alto de la etiqueta.
  const byWidth = (w - 14) / (longest * 0.8)
  const byHeight = (h - (brand ? 22 : 8)) / (ls.length * 1.05)
  const size = Math.max(8, Math.min(22, byWidth, byHeight))
  const cx = x + w / 2
  const top = y + (h - (brand ? 14 : 0)) / 2 - ((ls.length - 1) * size * 1.02) / 2
  return (
    <g fill={color} textAnchor="middle" style={{ fontFamily: 'Archivo, sans-serif' }}>
      {ls.map((l, i) => (
        <text
          key={i}
          x={cx}
          y={top + i * size * 1.02}
          fontSize={size}
          fontWeight={900}
          style={{ fontStretch: '112%' }}
          dominantBaseline="middle"
        >
          {l}
        </text>
      ))}
      {brand && (
        <text x={cx} y={y + h - 11} fontSize={9.5} fontWeight={600} opacity={0.75}>
          {brand}
        </text>
      )}
    </g>
  )
}

export function ProductArt({
  name,
  brand,
  categorySlug,
  dose,
  className,
  label,
}: {
  name: string
  brand: string
  categorySlug: string
  dose: Dose
  className?: string
  /** Texto accesible; vacío si el contenedor ya nombra el producto. */
  label?: string
}) {
  const shape = SHAPE[categorySlug] ?? 'bottle'
  const gloss = { fill: '#fff', opacity: 0.28, rx: 6 }
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return (
    <svg viewBox="0 0 200 250" className={className} preserveAspectRatio="xMidYMid meet" {...a11y}>
      <ellipse cx={100} cy={236} rx={shape === 'tub' ? 74 : 60} ry={8} fill={INK} opacity={0.14} />
      {shape === 'bottle' && (
        <>
          <rect x={64} y={14} width={72} height={38} rx={7} fill={INK} />
          <rect x={64} y={24} width={72} height={3} fill="#fff" opacity={0.2} />
          <rect x={58} y={48} width={84} height={14} rx={4} fill={dose.hue} />
          <rect x={42} y={58} width={116} height={172} rx={26} fill={dose.hue} />
          <rect x={42} y={100} width={116} height={92} fill="#fff" />
          <rect x={42} y={100} width={116} height={6} fill={dose.hue} opacity={0.35} />
          <Label name={name} brand={brand} x={42} y={106} w={116} h={86} />
          <rect x={52} y={70} width={10} height={148} {...gloss} />
        </>
      )}
      {shape === 'tub' && (
        <>
          <rect x={28} y={34} width={144} height={36} rx={10} fill={INK} />
          <rect x={28} y={60} width={144} height={4} fill="#fff" opacity={0.18} />
          <rect x={34} y={66} width={132} height={164} rx={18} fill={dose.hue} />
          <rect x={34} y={104} width={132} height={92} fill="#fff" />
          <Label name={name} brand={brand} x={34} y={104} w={132} h={92} />
          <rect x={44} y={76} width={10} height={144} {...gloss} />
        </>
      )}
      {shape === 'pouch' && (
        <>
          <path d="M50 22 H150 L162 206 Q164 230 138 230 H62 Q36 230 38 206 Z" fill={dose.hue} />
          <rect x={52} y={40} width={96} height={3} rx={1.5} fill={INK} opacity={0.35} />
          <rect x={56} y={96} width={88} height={96} rx={12} fill="#fff" />
          <Label name={name} brand={brand} x={56} y={96} w={88} h={96} />
          <circle cx={100} cy={64} r={7} fill="#fff" opacity={0.55} />
          <path d="M58 52 L52 210" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.25} />
        </>
      )}
      {shape === 'can' && (
        <>
          <rect x={58} y={20} width={84} height={212} rx={16} fill={dose.hue} />
          <rect x={62} y={20} width={76} height={12} rx={5} fill={INK} opacity={0.75} />
          <rect x={62} y={220} width={76} height={10} rx={5} fill={INK} opacity={0.35} />
          <g transform="rotate(-90 100 126)">
            <Label name={name} brand="" x={22} y={100} w={156} h={52} color={dose.ink} />
          </g>
          <rect x={68} y={40} width={9} height={172} {...gloss} />
        </>
      )}
      {shape === 'tube' && (
        <>
          <path d="M60 18 H140 L150 182 H50 Z" fill={dose.hue} />
          <rect x={58} y={14} width={84} height={10} rx={3} fill={dose.hue} />
          <path d="M60 18 H140" stroke={INK} strokeWidth={3} opacity={0.3} />
          <rect x={68} y={180} width={64} height={50} rx={8} fill={INK} />
          <rect x={60} y={72} width={80} height={88} rx={10} fill="#fff" />
          <Label name={name} brand={brand} x={60} y={72} w={80} h={88} />
          <path d="M70 30 L64 168" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.28} />
        </>
      )}
    </svg>
  )
}
