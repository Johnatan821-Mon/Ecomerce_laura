import type { Coupon, Order, PublicOrder, ShippingAddress } from '../domain/types.js';
import type { Prisma } from '../generated/prisma/client.js';

export const orderInclude = {
  lines: { orderBy: { position: 'asc' } },
  events: { orderBy: { at: 'asc' } },
} satisfies Prisma.OrderInclude;

export type OrderRow = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

const opt = <T>(v: T | null): T | undefined => v ?? undefined;

export const toOrder = (o: OrderRow): Order => ({
  code: o.code,
  status: o.status,
  source: o.source,
  userId: opt(o.userId),
  lines: o.lines.map((l) => ({
    productId: l.productId,
    variantId: l.variantId,
    slug: l.slug,
    name: l.name,
    variantLabel: l.variantLabel,
    quantity: l.quantity,
    unitPrice: l.unitPrice,
  })),
  subtotal: o.subtotal,
  shipping: o.shipping,
  discount: o.discount,
  total: o.total,
  couponCode: opt(o.couponCode),
  address: o.address as unknown as ShippingAddress,
  paymentMethod: opt(o.paymentMethod),
  carrier: opt(o.carrier),
  trackingNumber: opt(o.trackingNumber),
  internalNote: opt(o.internalNote),
  history: o.events.map((e) => ({ status: e.status, at: e.at.toISOString(), by: e.by, note: opt(e.note) })),
  createdAt: o.createdAt.toISOString(),
  expiresAt: o.expiresAt.toISOString(),
});

/** Vista del cliente: sin la nota interna del equipo. */
export const toPublicOrder = (o: OrderRow): PublicOrder => {
  const { internalNote: _internalNote, ...rest } = toOrder(o);
  return rest;
};

export const toCoupon = (c: Prisma.CouponGetPayload<object>): Coupon => ({
  id: c.id,
  code: c.code,
  type: c.type,
  value: c.value,
  startsAt: c.startsAt.toISOString(),
  endsAt: c.endsAt.toISOString(),
  maxUses: c.maxUses,
  uses: c.uses,
  minAmount: c.minAmount,
  active: c.active,
});

/** Dirección como la guarda el pedido: sin campos vacíos. */
export function cleanAddress(a: ShippingAddress): ShippingAddress {
  return {
    fullName: a.fullName,
    phone: a.phone,
    department: a.department,
    city: a.city,
    address: a.address,
    ...(a.email ? { email: a.email } : {}),
    ...(a.document ? { document: a.document } : {}),
    ...(a.neighborhood ? { neighborhood: a.neighborhood } : {}),
    ...(a.notes ? { notes: a.notes } : {}),
  };
}
