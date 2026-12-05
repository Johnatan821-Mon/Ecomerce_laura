const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

/** $189.900 (sin decimales, separador de miles con punto). */
export const formatCOP = (amount: number) => cop.format(amount).replace(/\s/g, '')

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Quita tildes y pasa a minúsculas: "Proteína" → "proteina". */
export const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** 3001234567 → 300 123 4567 */
export const formatPhone = (phone: string) => {
  const d = phone.replace(/\D/g, '').replace(/^57(?=\d{10}$)/, '')
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : phone
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
