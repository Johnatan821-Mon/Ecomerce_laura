import { z } from 'zod';
import { addressSchema } from '../domain/validation.js';

/** Cuerpos que acepta el panel. Lo que no está aquí (stock, lotes, ventas, fechas) no se puede enviar. */

const text = (max: number) => z.string().max(max);
const optText = (max: number) =>
  z
    .string()
    .max(max)
    .nullish()
    .transform((v) => v ?? undefined);
const money = z.number().int().nonnegative();

const statuses = [
  'ENVIADO_WHATSAPP',
  'CONFIRMADO',
  'PAGADO',
  'EN_PREPARACION',
  'DESPACHADO',
  'ENTREGADO',
  'CANCELADO',
  'VENCIDO',
] as const;

export const productSchema = z.object({
  slug: text(120),
  name: text(120),
  brand: text(80),
  categorySlug: text(80),
  goalSlugs: z.array(text(80)).max(10),
  description: text(5000).default(''),
  benefits: z.array(text(300)).max(20).default([]),
  usage: text(3000).default(''),
  ingredients: text(5000).default(''),
  warnings: text(3000).default(''),
  invima: optText(60),
  legend: optText(500),
  servingSize: optText(80),
  nutrition: z
    .array(z.object({ label: text(80), amount: text(40), dailyValue: optText(20), indent: z.boolean().optional() }))
    .max(40)
    .nullish()
    .transform((v) => v ?? undefined),
  // Fotos como ruta o en base64 (data URL) mientras no haya almacenamiento de archivos.
  images: z.array(text(5_000_000)).max(8).default([]),
  tags: z.array(z.enum(['NUEVO', 'MAS_VENDIDO', 'OFERTA'])).max(3).default([]),
  variants: z
    .array(
      z.object({
        id: z.string().max(64).optional(),
        sku: text(40),
        flavor: optText(60),
        size: text(60),
        price: money,
        previousPrice: money.nullish().transform((v) => v ?? undefined),
        weightGrams: money.default(0),
      }),
    )
    .max(30),
  active: z.boolean(),
  featured: z.boolean().default(false),
  seoTitle: optText(120),
  seoDescription: optText(300),
});

export const categoriesSchema = z
  .array(
    z.object({
      id: z.string().max(64).optional(),
      name: text(80),
      slug: text(80),
      image: optText(5_000_000),
      order: z.number().int(),
      requiresInvima: z.boolean(),
    }),
  )
  .max(50);

export const goalsSchema = z
  .array(z.object({ id: z.string().max(64).optional(), name: text(80), slug: text(80), order: z.number().int() }))
  .max(50);

export const adjustSchema = z.object({
  variantId: z.string().max(64),
  delta: z
    .number()
    .int('Escribe una cantidad distinta de cero.')
    .refine((n) => n !== 0, 'Escribe una cantidad distinta de cero.'),
  reason: z.string().trim().min(1, 'Indica el motivo del ajuste.').max(200),
  lot: z.object({ code: z.string().trim().min(1).max(40), expiresAt: z.iso.datetime({ offset: true }).or(z.iso.date()) }).optional(),
});

export const orderPatchSchema = z.object({
  status: z.enum(statuses).optional(),
  paymentMethod: z.string().max(80).optional(),
  carrier: z.string().max(80).optional(),
  trackingNumber: z.string().max(80).optional(),
  internalNote: z.string().max(1000).optional(),
  note: z.string().max(300).optional(),
});

export const manualOrderSchema = z.object({
  lines: z
    .array(z.object({ variantId: z.string().max(64), quantity: z.number().int().min(1, 'Revisa las cantidades.').max(999) }))
    .min(1, 'Agrega al menos un producto.')
    .max(50),
  address: addressSchema,
  shipping: money.default(0),
  discount: money.default(0),
  paymentMethod: z.string().max(80).optional(),
  status: z.enum(['ENVIADO_WHATSAPP', 'CONFIRMADO']),
  internalNote: z.string().max(1000).optional(),
});

export const activeSchema = z.object({ active: z.boolean() });

const isoDate = z.string().refine((v) => !Number.isNaN(new Date(v).getTime()), 'Revisa las fechas.');

export const contentSchema = z.object({
  banners: z
    .array(
      z.object({
        id: text(64),
        title: text(160),
        text: text(400),
        ctaLabel: text(60),
        ctaHref: text(300),
        image: optText(5_000_000),
      }),
    )
    .max(10),
  promo: z
    .object({ title: text(160), text: text(400), href: text(300), startsAt: isoDate, endsAt: isoDate, active: z.boolean() })
    .nullable(),
  faqs: z.array(z.object({ id: text(64), q: text(300), a: text(3000) })).max(50),
  sections: z.object({ bestSellers: z.boolean(), newArrivals: z.boolean(), reviews: z.boolean(), goals: z.boolean() }),
  legal: z
    .array(z.object({ slug: text(80), title: text(160), body: text(100_000), updatedAt: isoDate.optional() }))
    .max(20),
});

export const zonesSchema = z
  .array(
    z.object({
      id: z.string().max(64).optional(),
      department: text(80),
      city: optText(80),
      price: money,
      days: text(80),
    }),
  )
  .max(500);

export const couponsSchema = z
  .array(
    z.object({
      id: z.string().max(64).optional(),
      code: z.string().trim().toUpperCase(),
      type: z.enum(['PERCENT', 'FIXED']),
      value: z.number().int(),
      startsAt: isoDate,
      endsAt: isoDate,
      maxUses: z.number().int().nonnegative(),
      minAmount: money,
      active: z.boolean(),
    }),
  )
  .max(200);

export const settingsSchema = z.object({
  whatsapp: z.string().trim(),
  hours: text(200),
  email: text(120),
  phone: text(40),
  city: text(80),
  instagram: optText(200),
  facebook: optText(200),
  tiktok: optText(200),
  freeShippingFrom: money,
  reserveHours: z.number().int(),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(3, 'Escribe el nombre de la persona.').max(80),
  email: z.string().trim().email('Escribe un correo válido.').max(120),
  role: z.enum(['ADMIN', 'VENDEDOR']),
  password: z.string().min(8, 'La contraseña inicial necesita al menos 8 caracteres.').max(64),
});

export const updateUserSchema = z.object({ role: z.enum(['ADMIN', 'VENDEDOR']).optional(), active: z.boolean().optional() });
