import type { Category, Goal, Product, User } from '@/types'

/**
 * Datos de ejemplo para avanzar sin backend. Categorías y objetivos son los supuestos
 * provisionales del plan (§1); los productos son ficticios y no llevan registro INVIMA inventado.
 */
export const categories: Category[] = [
  { id: 'c1', name: 'Suplementos', slug: 'suplementos', order: 1 },
  { id: 'c2', name: 'Vitaminas', slug: 'vitaminas', order: 2 },
  { id: 'c3', name: 'Proteína y deporte', slug: 'proteina-y-deporte', order: 3 },
  { id: 'c4', name: 'Snacks saludables', slug: 'snacks-saludables', order: 4 },
  { id: 'c5', name: 'Bebidas e infusiones', slug: 'bebidas-e-infusiones', order: 5 },
  { id: 'c6', name: 'Cuidado personal natural', slug: 'cuidado-personal-natural', order: 6 },
]

export const goals: Goal[] = [
  { id: 'g1', name: 'Energía', slug: 'energia' },
  { id: 'g2', name: 'Descanso', slug: 'descanso' },
  { id: 'g3', name: 'Defensas', slug: 'defensas' },
  { id: 'g4', name: 'Rendimiento deportivo', slug: 'rendimiento-deportivo' },
  { id: 'g5', name: 'Piel y cabello', slug: 'piel-y-cabello' },
  { id: 'g6', name: 'Control de peso', slug: 'control-de-peso' },
]

const pending = 'Texto pendiente del cliente.'

export const products: Product[] = [
  {
    id: 'p1',
    slug: 'proteina-whey-ejemplo',
    name: 'Proteína Whey',
    brand: 'Marca de ejemplo',
    categorySlug: 'proteina-y-deporte',
    goalSlugs: ['rendimiento-deportivo'],
    description: pending,
    benefits: [],
    usage: pending,
    ingredients: pending,
    warnings: pending,
    servingSize: '1 scoop (30 g)',
    nutrition: [
      { label: 'Calorías', amount: '120 kcal' },
      { label: 'Proteína', amount: '24 g', dailyValue: '48 %' },
      { label: 'Carbohidratos', amount: '3 g', dailyValue: '1 %' },
      { label: 'Azúcares', amount: '1 g', indent: true },
      { label: 'Grasa total', amount: '1,5 g', dailyValue: '2 %' },
    ],
    images: [],
    tags: ['MAS_VENDIDO'],
    variants: [
      {
        id: 'p1v1',
        sku: 'HD-WHEY-VAI-2',
        flavor: 'Vainilla',
        size: '2 lb',
        price: 189900,
        stock: 12,
        weightGrams: 907,
      },
      {
        id: 'p1v2',
        sku: 'HD-WHEY-CHO-2',
        flavor: 'Chocolate',
        size: '2 lb',
        price: 189900,
        stock: 3,
        weightGrams: 907,
      },
    ],
    active: true,
  },
  {
    id: 'p2',
    slug: 'vitamina-c-ejemplo',
    name: 'Vitamina C 1000 mg',
    brand: 'Marca de ejemplo',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description: pending,
    benefits: [],
    usage: pending,
    ingredients: pending,
    warnings: pending,
    images: [],
    tags: ['NUEVO'],
    variants: [
      { id: 'p2v1', sku: 'HD-VITC-60', size: '60 tabletas', price: 39900, stock: 40, weightGrams: 120 },
    ],
    active: true,
  },
  {
    id: 'p3',
    slug: 'magnesio-ejemplo',
    name: 'Magnesio',
    brand: 'Marca de ejemplo',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description: pending,
    benefits: [],
    usage: pending,
    ingredients: pending,
    warnings: pending,
    images: [],
    tags: ['OFERTA'],
    variants: [
      {
        id: 'p3v1',
        sku: 'HD-MAG-90',
        size: '90 cápsulas',
        price: 52900,
        previousPrice: 61900,
        stock: 0,
        weightGrams: 150,
      },
    ],
    active: true,
  },
]

export const users: (User & { password: string })[] = [
  { id: 'u1', name: 'Admin de prueba', email: 'admin@healthydose.test', role: 'ADMIN', password: 'demo1234' },
  {
    id: 'u2',
    name: 'Cliente de prueba',
    email: 'cliente@healthydose.test',
    role: 'CLIENTE',
    password: 'demo1234',
  },
]
