import { Inject, Injectable } from '@nestjs/common';
import { toUser } from '../auth/auth.service.js';
import { PasswordService } from '../auth/password.service.js';
import { variantLabelOf } from '../catalog/product-view.js';
import { apiError } from '../common/errors.js';
import type { CartLine, PublicOrder, SavedAddress, ShippingAddress, User } from '../domain/types.js';
import type { Address } from '../generated/prisma/client.js';
import { orderInclude, toPublicOrder } from '../orders/order-view.js';
import { OrdersService } from '../orders/orders.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

const toAddress = (a: Address): SavedAddress => ({
  id: a.id,
  label: a.label,
  fullName: a.fullName,
  phone: a.phone,
  department: a.department,
  city: a.city,
  address: a.address,
  ...(a.email ? { email: a.email } : {}),
  ...(a.document ? { document: a.document } : {}),
  ...(a.neighborhood ? { neighborhood: a.neighborhood } : {}),
  ...(a.notes ? { notes: a.notes } : {}),
});

const addressData = (a: ShippingAddress, label: string) => ({
  label,
  fullName: a.fullName,
  phone: a.phone,
  email: a.email || null,
  document: a.document || null,
  department: a.department,
  city: a.city,
  address: a.address,
  neighborhood: a.neighborhood || null,
  notes: a.notes || null,
});

const isUuid = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

@Injectable()
export class AccountService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(OrdersService) private readonly orders: OrdersService,
    @Inject(PasswordService) private readonly passwords: PasswordService,
  ) {}

  async orderList(userId: string): Promise<PublicOrder[]> {
    await this.orders.expire();
    const rows = await this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: orderInclude,
    });
    return rows.map(toPublicOrder);
  }

  async order(userId: string, code: string): Promise<PublicOrder> {
    const o = await this.prisma.order.findFirst({ where: { code, userId }, include: orderInclude });
    if (!o) throw apiError(404, 'No encontramos ese pedido en tu cuenta.');
    return toPublicOrder(o);
  }

  async addresses(userId: string): Promise<SavedAddress[]> {
    const rows = await this.prisma.address.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } });
    return rows.map(toAddress);
  }

  async addAddress(userId: string, a: ShippingAddress, label?: string): Promise<SavedAddress> {
    const row = await this.prisma.address.create({ data: { userId, ...addressData(a, label?.trim() || 'Dirección') } });
    return toAddress(row);
  }

  async updateAddress(userId: string, id: string, a: ShippingAddress, label?: string): Promise<SavedAddress> {
    const prev = isUuid(id) ? await this.prisma.address.findFirst({ where: { id, userId } }) : null;
    if (!prev) throw apiError(404, 'No encontramos esa dirección.');
    const row = await this.prisma.address.update({
      where: { id },
      data: addressData(a, label?.trim() || prev.label),
    });
    return toAddress(row);
  }

  async deleteAddress(userId: string, id: string): Promise<void> {
    if (isUuid(id)) await this.prisma.address.deleteMany({ where: { id, userId } });
  }

  async updateProfile(userId: string, name: string, phone?: string): Promise<User> {
    const u = await this.prisma.user.update({ where: { id: userId }, data: { name: name.trim(), phone: phone || null } });
    return toUser(u);
  }

  async changePassword(userId: string, current: string, next: string): Promise<void> {
    const u = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await this.passwords.verify(u.passwordHash, current)))
      throw apiError(422, 'La contraseña actual no coincide.');
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash: await this.passwords.hash(next) } });
  }

  /** Carrito guardado: se recalcula con precio y stock actuales; lo que ya no existe o se agotó se omite. */
  async cart(userId: string): Promise<CartLine[]> {
    const items = await this.prisma.cartItem.findMany({
      where: { userId },
      orderBy: { position: 'asc' },
      include: { variant: { include: { product: true } } },
    });
    return items.flatMap(({ variant: v, quantity }) => {
      if (!v.product.active || v.stock === 0) return [];
      const line: CartLine = {
        productId: v.productId,
        variantId: v.id,
        slug: v.product.slug,
        name: v.product.name,
        variantLabel: variantLabelOf(v),
        unitPrice: v.price,
        quantity: Math.min(quantity, v.stock),
        maxQuantity: v.stock,
      };
      if (v.product.images[0]) line.image = v.product.images[0];
      if (v.previousPrice) line.previousPrice = v.previousPrice;
      return [line];
    });
  }

  async saveCart(userId: string, lines: { variantId: string; quantity: number }[]): Promise<CartLine[]> {
    const merged = new Map<string, number>();
    for (const l of lines) if (isUuid(l.variantId)) merged.set(l.variantId, (merged.get(l.variantId) ?? 0) + l.quantity);
    const existing = await this.prisma.variant.findMany({ where: { id: { in: [...merged.keys()] } }, select: { id: true } });
    const known = new Set(existing.map((v) => v.id));
    await this.prisma.$transaction([
      this.prisma.cartItem.deleteMany({ where: { userId } }),
      this.prisma.cartItem.createMany({
        data: [...merged]
          .filter(([id]) => known.has(id))
          .map(([variantId, quantity], position) => ({ userId, variantId, quantity: Math.min(quantity, 99), position })),
      }),
    ]);
    return this.cart(userId);
  }

  async reviewed(userId: string): Promise<{ orderCode: string; productId: string }[]> {
    const codes = await this.prisma.order.findMany({ where: { userId }, select: { code: true } });
    const rows = await this.prisma.review.findMany({
      where: { orderCode: { in: codes.map((c) => c.code) } },
      select: { orderCode: true, productId: true },
    });
    return rows;
  }

  /** Solo de productos de pedidos ENTREGADOS del propio cliente, una por producto y pedido. */
  async review(user: { id: string; name: string }, b: { orderCode: string; productId: string; rating: number; text: string }) {
    const o = await this.prisma.order.findFirst({
      where: { code: b.orderCode, userId: user.id },
      include: { lines: true },
    });
    if (!o || o.status !== 'ENTREGADO') throw apiError(422, 'Solo puedes reseñar productos de pedidos entregados.');
    const line = o.lines.find((l) => l.productId === b.productId);
    if (!line) throw apiError(422, 'Ese producto no está en el pedido.');
    if (await this.prisma.review.findUnique({ where: { orderCode_productId: { orderCode: o.code, productId: b.productId } } }))
      throw apiError(409, 'Ya reseñaste este producto de ese pedido.');
    if (!(await this.prisma.product.findUnique({ where: { id: b.productId }, select: { id: true } })))
      throw apiError(422, 'Ese producto ya no está en la tienda.');
    const city = (o.address as { city?: string }).city ?? '';
    await this.prisma.review.create({
      data: {
        productId: b.productId,
        productName: line.name,
        orderCode: o.code,
        userId: user.id,
        name: user.name.split(' ')[0],
        city,
        rating: b.rating,
        text: b.text.trim(),
      },
    });
  }
}
