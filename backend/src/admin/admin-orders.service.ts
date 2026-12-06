import { Inject, Injectable } from '@nestjs/common';
import { variantLabelOf } from '../catalog/product-view.js';
import type { AuthUser } from '../common/auth.types.js';
import { apiError } from '../common/errors.js';
import { normalize } from '../domain/format.js';
import { canMoveTo, countsAsSale, orderCode } from '../domain/orders.js';
import type { Dashboard, Order, OrderStatus, ShippingAddress } from '../domain/types.js';
import type { Prisma } from '../generated/prisma/client.js';
import { InventoryService, StockConflict } from '../inventory/inventory.service.js';
import { cleanAddress, orderInclude, toOrder, type OrderRow } from '../orders/order-view.js';
import { OrdersService } from '../orders/orders.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StoreConfigService } from '../store/store-config.js';

const DAY = 86_400_000;
const HOUR = 3_600_000;
/** Colombia no tiene horario de verano: el día de la tienda empieza a las 00:00 de Bogotá (UTC−5). */
const BOGOTA_OFFSET = 5 * HOUR;
const startOfDay = (d: Date) => new Date(Math.floor((d.getTime() - BOGOTA_OFFSET) / DAY) * DAY + BOGOTA_OFFSET);

export interface OrderPatch {
  status?: OrderStatus;
  paymentMethod?: string;
  carrier?: string;
  trackingNumber?: string;
  internalNote?: string;
  note?: string;
}

export interface ManualOrderInput {
  lines: { variantId: string; quantity: number }[];
  address: ShippingAddress;
  shipping: number;
  discount: number;
  paymentMethod?: string;
  status: 'ENVIADO_WHATSAPP' | 'CONFIRMADO';
  internalNote?: string;
}

@Injectable()
export class AdminOrdersService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(OrdersService) private readonly orders: OrdersService,
    @Inject(InventoryService) private readonly inventory: InventoryService,
    @Inject(StoreConfigService) private readonly config: StoreConfigService,
  ) {}

  async list(f: { estado?: string; q?: string; desde?: string; hasta?: string }): Promise<Order[]> {
    await this.orders.expire();
    const date = (v?: string) => {
      const d = v ? new Date(v) : null;
      return d && !Number.isNaN(d.getTime()) ? d : undefined;
    };
    const from = date(f.desde);
    const to = date(f.hasta);
    const q = normalize(f.q ?? '');
    const where: Prisma.OrderWhereInput = {
      ...(f.estado ? { status: f.estado as OrderStatus } : {}),
      ...(from || to ? { createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}),
    };
    const rows = await this.prisma.order.findMany({ where, orderBy: { createdAt: 'desc' }, include: orderInclude });
    // Búsqueda sin tildes ni mayúsculas en código, nombre, celular, ciudad y correo (como el backend simulado).
    const hit = (o: OrderRow) => {
      const a = o.address as unknown as ShippingAddress;
      return normalize([o.code, a.fullName, o.phone, a.city, a.email ?? ''].join(' ')).includes(q);
    };
    return (q ? rows.filter(hit) : rows).map(toOrder);
  }

  async detail(code: string): Promise<Order> {
    const o = await this.orders.find(code);
    if (!o) throw apiError(404, 'No existe ese pedido.');
    return toOrder(o);
  }

  /** Datos del despacho y cambio de estado. Se valida sobre el resultado antes de tocar el pedido. */
  async update(code: string, b: OrderPatch, by: AuthUser): Promise<Order> {
    const o = await this.orders.find(code);
    if (!o) throw apiError(404, 'No existe ese pedido.');
    const pick = (v: string | undefined, prev: string | null) => (v === undefined ? prev : v.trim() || null);
    const next = {
      paymentMethod: pick(b.paymentMethod, o.paymentMethod),
      carrier: pick(b.carrier, o.carrier),
      trackingNumber: pick(b.trackingNumber, o.trackingNumber),
      internalNote: pick(b.internalNote, o.internalNote),
    };
    const moving = b.status && b.status !== o.status ? b.status : null;
    if (moving) {
      if (!canMoveTo(o.status, moving)) throw apiError(422, 'Ese cambio de estado no está permitido desde el estado actual.');
      if (moving === 'DESPACHADO' && (!next.carrier || !next.trackingNumber))
        throw apiError(422, 'Para despachar, registra la transportadora y el número de guía.');
      if (moving === 'PAGADO' && !next.paymentMethod)
        throw apiError(422, 'Registra la forma de pago acordada antes de marcarlo pagado.');
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id: o.id }, data: next });
      if (moving && !(await this.orders.setStatus(tx, o.id, o.status, moving, by.name, b.note?.trim() || undefined)))
        throw apiError(409, 'Otra persona cambió este pedido. Recarga para ver su estado actual.');
    });
    return this.detail(code);
  }

  /** Pedido manual: ventas que llegan por WhatsApp sin pasar por la web. */
  async createManual(b: ManualOrderInput, by: AuthUser): Promise<Order> {
    const variants = await this.prisma.variant.findMany({
      where: { id: { in: b.lines.map((l) => l.variantId).filter((id) => /^[0-9a-f-]{36}$/i.test(id)) } },
      include: { product: true },
    });
    const byId = new Map(variants.map((v) => [v.id, v]));
    const lines = b.lines.map((l, position) => {
      const v = byId.get(l.variantId);
      if (!v) throw apiError(422, 'Hay un producto que ya no existe.');
      if (l.quantity > v.stock) throw apiError(422, `${v.product.name} ${variantLabelOf(v)}: hay ${v.stock} unidades.`);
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
    const discount = Math.min(Math.max(0, b.discount), subtotal);
    const shipping = Math.max(0, b.shipping);
    const settings = await this.config.settings();
    const address = cleanAddress(b.address);

    try {
      const code = await this.prisma.$transaction(async (tx) => {
        const number = await this.orders.nextNumber(tx);
        const code = orderCode(number);
        for (const l of lines) await this.inventory.move(tx, l.variantId, -l.quantity, `Reserva pedido ${code}`, by.name);
        const now = new Date();
        const created = await tx.order.create({
          data: {
            number,
            code,
            source: 'MANUAL',
            subtotal,
            shipping,
            discount,
            total: subtotal - discount + shipping,
            address: address as unknown as Prisma.InputJsonValue,
            phone: address.phone,
            paymentMethod: b.paymentMethod?.trim() || null,
            internalNote: b.internalNote?.trim() || null,
            createdAt: now,
            expiresAt: new Date(now.getTime() + settings.reserveHours * HOUR),
            lines: { create: lines },
            events: { create: [{ status: 'ENVIADO_WHATSAPP', by: by.name, note: 'Pedido manual', at: now }] },
          },
        });
        if (b.status === 'CONFIRMADO') await this.orders.setStatus(tx, created.id, 'ENVIADO_WHATSAPP', 'CONFIRMADO', by.name);
        return code;
      });
      return this.detail(code);
    } catch (e) {
      if (e instanceof StockConflict) throw apiError(422, 'Mientras registrabas el pedido se vendieron unidades. Revisa las cantidades.');
      throw e;
    }
  }

  async dashboard(): Promise<Dashboard> {
    await this.orders.expire();
    const now = new Date();
    const today = startOfDay(now);
    const monthStart = new Date(today.getTime() - 29 * DAY);
    const recent = await this.prisma.order.findMany({
      where: { createdAt: { gte: monthStart } },
      include: { lines: true },
    });
    const todayByStatus: Dashboard['todayByStatus'] = {};
    for (const o of recent.filter((o) => o.createdAt >= today))
      todayByStatus[o.status] = (todayByStatus[o.status] ?? 0) + 1;

    const sold = recent.filter(countsAsSale);
    const since = (days: number) => sold.filter((o) => o.createdAt >= new Date(today.getTime() - (days - 1) * DAY));
    const salesByDay = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today.getTime() - (29 - i) * DAY);
      const next = new Date(d.getTime() + DAY);
      const total = sold.filter((o) => o.createdAt >= d && o.createdAt < next).reduce((s, o) => s + o.total, 0);
      return { day: d.toISOString(), total };
    });
    const qty = new Map<string, number>();
    for (const o of since(30)) for (const l of o.lines) qty.set(l.name, (qty.get(l.name) ?? 0) + l.quantity);

    const low = await this.prisma.variant.findMany({
      where: { stock: { lte: 5 }, product: { active: true } },
      include: { product: { select: { name: true } } },
      orderBy: { stock: 'asc' },
    });
    const lots = await this.prisma.lot.findMany({
      where: { quantity: { gt: 0 }, expiresAt: { lt: new Date(now.getTime() + 60 * DAY) } },
      include: { variant: { include: { product: { select: { name: true } } } } },
      orderBy: { expiresAt: 'asc' },
    });
    return {
      todayByStatus,
      weekSales: since(7).reduce((s, o) => s + o.total, 0),
      monthSales: since(30).reduce((s, o) => s + o.total, 0),
      salesByDay,
      topProducts: [...qty]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, quantity]) => ({ name, quantity })),
      lowStock: low.map((v) => ({ productName: v.product.name, variantLabel: variantLabelOf(v), stock: v.stock })),
      expiringLots: lots.map((l) => ({
        productName: l.variant.product.name,
        variantLabel: variantLabelOf(l.variant),
        code: l.code,
        expiresAt: l.expiresAt.toISOString(),
      })),
    };
  }
}
