import type { Lot, NutritionRow, Product, Variant } from '../domain/types.js';
import type { Prisma } from '../generated/prisma/client.js';

/** Lo que hay que cargar de la base para armar un `Product` del contrato. */
export const productInclude = {
  category: { select: { slug: true } },
  goals: { orderBy: { position: 'asc' }, include: { goal: { select: { slug: true } } } },
  variants: { orderBy: { position: 'asc' }, include: { lots: { orderBy: { expiresAt: 'asc' } } } },
} satisfies Prisma.ProductInclude;

export type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;
type VariantRow = ProductRow['variants'][number];

/** `null` de la base → campo ausente en el JSON, como en el contrato (`campo?: tipo`). */
const opt = <T>(v: T | null): T | undefined => v ?? undefined;

export const toLot = (l: VariantRow['lots'][number]): Lot => ({
  id: l.id,
  code: l.code,
  expiresAt: l.expiresAt.toISOString(),
  quantity: l.quantity,
});

export const toVariant = (v: VariantRow): Variant => ({
  id: v.id,
  sku: v.sku,
  flavor: opt(v.flavor),
  size: v.size,
  price: v.price,
  previousPrice: opt(v.previousPrice),
  stock: v.stock,
  weightGrams: v.weightGrams,
  lots: v.lots.map(toLot),
});

export const toProduct = (p: ProductRow): Product => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  brand: p.brand,
  categorySlug: p.category.slug,
  goalSlugs: p.goals.map((g) => g.goal.slug),
  description: p.description,
  benefits: p.benefits,
  usage: p.usage,
  ingredients: p.ingredients,
  warnings: p.warnings,
  invima: opt(p.invima),
  legend: opt(p.legend),
  servingSize: opt(p.servingSize),
  nutrition: opt(p.nutrition as NutritionRow[] | null),
  images: p.images,
  tags: p.tags,
  variants: p.variants.map(toVariant),
  active: p.active,
  featured: p.featured,
  soldCount: p.soldCount,
  createdAt: p.createdAt.toISOString(),
  seoTitle: opt(p.seoTitle),
  seoDescription: opt(p.seoDescription),
});

/** "Vainilla · 2 lb" */
export const variantLabelOf = (v: { flavor: string | null; size: string }) =>
  [v.flavor, v.size].filter(Boolean).join(' · ');
