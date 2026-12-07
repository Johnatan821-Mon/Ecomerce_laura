import type { CSSProperties } from 'react'
import type { Product } from '@/types'

/**
 * Color por objetivo (paleta de referencia del cliente, Coolors). El color es información: el cliente
 * aprende que morado es descanso y amarillo energía. `ink` es el color de texto que pasa WCAG AA encima.
 * Naranja rojizo y fucsia no pasan AA con ningún texto: se usan solo como relleno sin texto.
 */
export interface Dose {
  hue: string
  ink: string
}

const INK = '#123D2D'
const WHITE = '#FFFFFF'

export const GOAL_DOSE: Record<string, Dose> = {
  energia: { hue: '#F6DB00', ink: INK },
  descanso: { hue: '#AB2C97', ink: WHITE },
  defensas: { hue: '#FB9102', ink: INK },
  'rendimiento-deportivo': { hue: '#EB1514', ink: WHITE },
  'piel-y-cabello': { hue: '#F9A2AB', ink: INK },
  'control-de-peso': { hue: '#7BD10C', ink: INK },
}

export const CATEGORY_DOSE: Record<string, Dose> = {
  suplementos: { hue: '#22C3BE', ink: INK },
  vitaminas: { hue: '#FB9102', ink: INK },
  'proteina-y-deporte': { hue: '#EB1514', ink: WHITE },
  'snacks-saludables': { hue: '#2CBD10', ink: INK },
  'bebidas-e-infusiones': { hue: '#22C3BE', ink: INK },
  'cuidado-personal-natural': { hue: '#F9A2AB', ink: INK },
}

/** Si el administrador crea objetivos o categorías nuevas, reciben un color fijo según su nombre. */
const ROTATION: Dose[] = [
  { hue: '#22C3BE', ink: INK },
  { hue: '#7BD10C', ink: INK },
  { hue: '#FB9102', ink: INK },
  { hue: '#F9A2AB', ink: INK },
  { hue: '#F6DB00', ink: INK },
  { hue: '#AB2C97', ink: WHITE },
]
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
const rotate = (slug: string) => ROTATION[hash(slug) % ROTATION.length]

export const goalDose = (slug: string): Dose => GOAL_DOSE[slug] ?? rotate(slug)
export const categoryDose = (slug: string): Dose => CATEGORY_DOSE[slug] ?? rotate(slug)

/** El producto toma el color de su primer objetivo; sin objetivo, el de su categoría. */
export const productDose = (p: Pick<Product, 'goalSlugs' | 'categorySlug'>): Dose =>
  p.goalSlugs[0] ? goalDose(p.goalSlugs[0]) : categoryDose(p.categorySlug)

/** Variables CSS que consumen las clases `.dose-*` de index.css. */
export const doseVars = (d: Dose) => ({ '--dose': d.hue, '--dose-ink': d.ink }) as CSSProperties

/**
 * Versión profunda de cada color, para fondos grandes con texto blanco (hero y botones de la landing).
 * Todos pasan WCAG AA con blanco.
 */
const GOAL_DEEP: Record<string, string> = {
  energia: '#2E7D4F',
  descanso: '#6A3FB5',
  defensas: '#C2541B',
  'rendimiento-deportivo': '#1F6FB0',
  'piel-y-cabello': '#C2366F',
  'control-de-peso': '#1F7A6A',
}
const CATEGORY_DEEP: Record<string, string> = {
  suplementos: '#1F7A6A',
  vitaminas: '#C2541B',
  'proteina-y-deporte': '#1F6FB0',
  'snacks-saludables': '#2E7D4F',
  'bebidas-e-infusiones': '#1F6FB0',
  'cuidado-personal-natural': '#C2366F',
}
const DEEP_ROTATION = ['#1F6FB0', '#2E7D4F', '#C2541B', '#C2366F', '#6A3FB5', '#1F7A6A']

export const goalDeep = (slug: string) => GOAL_DEEP[slug] ?? DEEP_ROTATION[hash(slug) % DEEP_ROTATION.length]
export const categoryDeep = (slug: string) =>
  CATEGORY_DEEP[slug] ?? DEEP_ROTATION[hash(slug) % DEEP_ROTATION.length]
export const productDeep = (p: Pick<Product, 'goalSlugs' | 'categorySlug'>) =>
  p.goalSlugs[0] ? goalDeep(p.goalSlugs[0]) : categoryDeep(p.categorySlug)
