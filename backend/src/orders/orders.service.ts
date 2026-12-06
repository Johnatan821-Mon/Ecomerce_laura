import { HttpException, Inject, Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { variantLabelOf } from '../catalog/product-view.js';
import type { AuthUser } from '../common/auth.types.js';
import { apiError } from '../common/errors.js';
import { ENV, type Env } from '../config/env.js';
import { orderCode, releasesStock } from '../domain/orders.js';
import { checkCoupon, computeTotals, shippingZoneFor } from '../domain/pricing.js';
import type { OrderConflict, OrderStatus, PublicOrder, ShippingAddress } from '../domain/types.js';
import type { Prisma } from '../generated/prisma/client.js';
import { InventoryService, StockConflict } from '../inventory/inventory.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toZone } from '../store/store.controller.js';
import { StoreConfigService } from '../store/store-config.js';
import { cleanAddress, orderInclude, toCoupon, toPublicOrder, type OrderRow } from './order-view.js';

type Tx = Prisma.TransactionClient;
const HOUR = 3_600_000;
const EXPIRE_EVERY_MS = 5 * 60_000;

export interface DraftLine {
  variantId: string;
  quantity: number;
  unitPrice: number;
}

const conflict = (body: OrderConflict) => new HttpException(body, 409);
const outOfStock = (lines: OrderConflict['lines']) =>
  conflict({
    code: 'OUT_OF_STOCK',
    message: 'Algunos productos ya no tienen las unidades que pediste. Ajustamos tu carrito.',
    lines,
  });

@Injectable()
export class OrdersService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger('Pedidos');
  private timer: NodeJS.Timeout | null = null;

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(InventoryService) private readonly inventory: InventoryService,
    @Inject(StoreConfigService) private readonly config: StoreConfigService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** Además de vencer al leer, un barrido periódico libera el stock de pedidos olvidados. */
  onModuleInit() {
    if (this.env.NODE_ENV === 'test') return;
    this.timer = setInterval(() => {
      this.expire().catch((e: unknown) => this.log.error(`No se pudieron vencer pedidos: ${String(e)}`));
    }, EXPIRE_EVERY_MS);
    this.timer.unref();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  /**
   * Registra el pedido de la web: revalida precios y stock contra la base, aplica cupón y envío, reserva el
   * stock y devuelve el código. Si algo cambió responde 409 con el detalle para que el carrito se ajuste.
   */
  async create(
    draft: { lines: DraftLine[]; address: ShippingAddress; couponCode?: string },
    user: AuthUser | undefined,
  ): Promise<PublicOrder> {
    const ids = [...new Set(draft.lines.map((l) => l.variantId))];
    const variants = await this.prisma.variant.findMany({
      where: { id: { in: ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id)) } },
      include: { product: true },
    });
    const byId = new Map(variants.map((v) => [v.id, v]));

    const changed: OrderConflict['lines'] = [];
    let missing = false;
    for (const l of draft.lines) {
      const v = byId.get(l.variantId);
      if (!v || !v.product.active) {
        changed.push({ variantId: l.variantId, price: l.unitPrice, stock: 0 });
        missing = true;
      } else if (v.price !== l.unitPrice || v.stock < l.quantity) {
        if (v.stock < l.quantity) missing = true;
        changed.push({ variantId: v.id, price: v.price, stock: v.stock });
      }
    }
    if (changed.length) {
      throw missing
        ? outOfStock(changed)
        : conflict({
            code: 'PRICE_CHANGED',
            message: 'Cambió el precio de algunos productos. Revisa el resumen antes de enviar.',
            lines: changed,
          });
    }

    const lines = draft.lines.map((l, position) => {
      const v = byId.get(l.variantId)!;
      return {
        productId: v.productId,
        variantId: v.id,
        slug: v.product.slug,
        name: v.product.name,
        variantLabel: variantLabelOf(v),
        quantity: l.quantity,
        unitPrice: v.price,
        position,
      };
    });
    const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
    const settings = await this.config.settings();
    const address = cleanAddress(draft.address);
    const zones = (await this.prisma.shippingZone.findMany()).map(toZone);

    try {
      const row = await this.prisma.$transaction(async (tx) => {
        let discount = 0;
        let couponCode: string | null = null;
        if (draft.couponCode) {
          const code = draft.couponCode.trim().toUpperCase();
          const coupon = await tx.coupon.findUnique({ where: { code } });
          const check = checkCoupon(coupon ? toCoupon(coupon) : undefined, subtotal);
          if (!check.ok) throw apiError(422, check.reason);
          // Uso atómico: dos pedidos simultáneos no pasan el máximo de usos.
          const used = await tx.coupon.updateMany({
            where: { id: coupon!.id, OR: [{ maxUses: 0 }, { uses: { lt: coupon!.maxUses } }] },
            data: { uses: { increment: 1 } },
          });
          if (used.count === 0) throw apiError(422, 'Ese cupón ya se usó el máximo de veces.');
          discount = check.discount;
          couponCode = coupon!.code;
        }
        const zone = shippingZoneFor(zones, address.department, address.city);
        const totals = computeTotals({ subtotal, zone, discount, freeShippingFrom: settings.freeShippingFrom });
        const number = await this.nextNumber(tx);
        const code = orderCode(number);
        const now = new Date();

        for (const l of lines) await this.inventory.move(tx, l.variantId, -l.quantity, `Reserva pedido ${code}`, 'Sistema');

        const created = await tx.order.create({
          data: {
            number,
            code,
            source: 'WEB',
            userId: user?.id ?? null,
            subtotal,
            // Sin tarifa configurada para la ciudad, el envío se acuerda por WhatsApp.
            shipping: totals.shipping ?? 0,
            discount,
            total: totals.total,
            couponCode,
            address: address as unknown as Prisma.InputJsonValue,
            phone: address.phone,
            createdAt: now,
            expiresAt: new Date(now.getTime() + settings.reserveHours * HOUR),
            lines: { create: lines },
            events: { create: [{ status: 'ENVIADO_WHATSAPP', by: user?.name ?? 'Cliente', at: now }] },
          },
          include: orderInclude,
        });
        if (user) await tx.cartItem.deleteMany({ where: { userId: user.id } });
        return created;
      });
      return toPublicOrder(row);
    } catch (e) {
      if (e instanceof StockConflict) {
        // Otra compra se llevó las unidades mientras se registraba este pedido.
        const fresh = await this.prisma.variant.findMany({ where: { id: { in: ids } } });
        throw outOfStock(fresh.map((v) => ({ variantId: v.id, price: v.price, stock: v.stock })));
      }
      throw e;
    }
  }

  /** Seguimiento sin cuenta: código + celular (dígitos ya normalizados). */
  async track(code: string, phone: string): Promise<PublicOrder> {
    await this.expire();
    const o = await this.prisma.order.findUnique({ where: { code: code.trim().toUpperCase() }, include: orderInclude });
    if (!o || o.phone !== phone)
      throw apiError(
        404,
        'No encontramos un pedido con ese código y ese celular. Revisa los datos del mensaje de WhatsApp.',
      );
    return toPublicOrder(o);
  }

  /** Pedidos sin confirmar después del plazo de reserva pasan a VENCIDO y liberan stock. */
  async expire(now = new Date()): Promise<number> {
    const due = await this.prisma.order.findMany({
      where: { status: 'ENVIADO_WHATSAPP', expiresAt: { lt: now } },
      select: { id: true },
    });
    let n = 0;
    for (const { id } of due) {
      const done = await this.prisma.$transaction((tx) => this.setStatus(tx, id, 'ENVIADO_WHATSAPP', 'VENCIDO', 'Sistema'));
      if (done) n++;
    }
    return n;
  }

  /**
   * Cambia el estado solo si el pedido sigue en `from` (si otro proceso ya lo cambió, no hace nada y devuelve
   * false). Pasar a CANCELADO o VENCIDO devuelve el stock reservado, una sola vez.
   */
  async setStatus(tx: Tx, orderId: string, from: OrderStatus, to: OrderStatus, by: string, note?: string) {
    const { count } = await tx.order.updateMany({ where: { id: orderId, status: from }, data: { status: to } });
    if (count === 0) return false;
    await tx.orderEvent.create({ data: { orderId, status: to, by, note: note ?? null } });
    if (releasesStock(to) && !releasesStock(from)) {
      const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { lines: true } });
      for (const l of order.lines) {
        // Una presentación que ya no existe no tiene a dónde volver: el historial del pedido la conserva.
        if (await tx.variant.findUnique({ where: { id: l.variantId }, select: { id: true } }))
          await this.inventory.move(tx, l.variantId, l.quantity, `Pedido ${order.code} ${to.toLowerCase()}`, by);
      }
    }
    return true;
  }

  async nextNumber(tx: Tx): Promise<number> {
    const [{ n }] = await tx.$queryRaw<{ n: bigint }[]>`SELECT nextval(pg_get_serial_sequence('orders', 'number')) AS n`;
    return Number(n);
  }

  find(code: string): Promise<OrderRow | null> {
    return this.prisma.order.findUnique({ where: { code }, include: orderInclude });
  }
}
