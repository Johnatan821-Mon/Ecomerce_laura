import { Inject, Injectable } from '@nestjs/common';
import { PasswordService } from '../auth/password.service.js';
import type { AuthUser } from '../common/auth.types.js';
import { apiError } from '../common/errors.js';
import { countsAsSale } from '../domain/orders.js';
import type { Coupon, Customer, Settings, ShippingAddress, ShippingZone, SiteContent, User } from '../domain/types.js';
import { toCoupon } from '../orders/order-view.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toZone } from '../store/store.controller.js';
import { CONFIG_KEYS, StoreConfigService } from '../store/store-config.js';

type StaffUser = User & { active: boolean; createdAt: string };

@Injectable()
export class AdminStoreService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(StoreConfigService) private readonly config: StoreConfigService,
    @Inject(PasswordService) private readonly passwords: PasswordService,
  ) {}

  /** Clientes con cuenta y, aparte, compradores sin cuenta agrupados por el celular de sus pedidos. */
  async customers(): Promise<Customer[]> {
    const [users, orders] = await Promise.all([
      this.prisma.user.findMany({ where: { role: 'CLIENTE' } }),
      this.prisma.order.findMany({ select: { userId: true, phone: true, address: true, total: true, status: true, createdAt: true } }),
    ]);
    const sold = orders.filter(countsAsSale);
    const stats = (match: (o: (typeof orders)[number]) => boolean) => {
      const list = sold.filter(match);
      return { ordersCount: list.length, totalSpent: list.reduce((s, o) => s + o.total, 0) };
    };
    const registered: Customer[] = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      ...(u.phone ? { phone: u.phone } : {}),
      role: u.role,
      guest: false,
      active: u.active,
      createdAt: u.createdAt.toISOString(),
      ...stats((o) => o.userId === u.id),
    }));
    const guests = new Map<string, Customer>();
    for (const o of [...orders].filter((o) => !o.userId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
      if (guests.has(o.phone)) continue;
      const a = o.address as unknown as ShippingAddress;
      guests.set(o.phone, {
        id: `g-${o.phone}`,
        name: a.fullName,
        email: a.email ?? '',
        phone: o.phone,
        role: 'CLIENTE',
        guest: true,
        active: true,
        createdAt: o.createdAt.toISOString(),
        ...stats((x) => !x.userId && x.phone === o.phone),
      });
    }
    return [...registered, ...guests.values()].sort((a, b) => b.totalSpent - a.totalSpent);
  }

  /** Desactivar cierra también sus sesiones abiertas. */
  async setCustomerActive(id: string, active: boolean): Promise<void> {
    const u = /^[0-9a-f-]{36}$/i.test(id) ? await this.prisma.user.findFirst({ where: { id, role: 'CLIENTE' } }) : null;
    if (!u) throw apiError(404, 'Solo se pueden desactivar clientes con cuenta.');
    await this.setActive(u.id, active);
  }

  content(): Promise<SiteContent> {
    return this.config.content();
  }

  /** Una página legal cuyo texto cambió registra la fecha de actualización (la ley pide mostrarla). */
  async saveContent(c: SiteContent): Promise<SiteContent> {
    if (c.promo && c.promo.active && c.promo.endsAt <= c.promo.startsAt)
      throw apiError(422, 'La promoción debe terminar después de empezar.');
    const prev = await this.config.content();
    const legal = c.legal.map((l) => {
      const old = prev.legal.find((x) => x.slug === l.slug);
      return !old || old.body !== l.body || old.title !== l.title ? { ...l, updatedAt: new Date().toISOString() } : { ...l, updatedAt: old.updatedAt };
    });
    return this.config.save(CONFIG_KEYS.content, { ...c, legal });
  }

  async saveZones(list: Omit<ShippingZone, 'id'>[]): Promise<ShippingZone[]> {
    if (list.some((z) => !z.department || !(z.price >= 0) || !z.days.trim()))
      throw apiError(422, 'Cada zona necesita departamento, tarifa y días estimados.');
    const keys = list.map((z) => `${z.department}|${(z.city ?? '').toLowerCase().trim()}`);
    if (new Set(keys).size !== keys.length) throw apiError(422, 'Hay dos tarifas para el mismo destino.');
    await this.prisma.$transaction([
      this.prisma.shippingZone.deleteMany(),
      this.prisma.shippingZone.createMany({
        data: list.map((z) => ({ department: z.department, city: z.city?.trim() || null, price: z.price, days: z.days.trim() })),
      }),
    ]);
    const rows = await this.prisma.shippingZone.findMany({ orderBy: [{ department: 'asc' }, { city: 'asc' }] });
    return rows.map(toZone);
  }

  async coupons(): Promise<Coupon[]> {
    const rows = await this.prisma.coupon.findMany({ orderBy: { startsAt: 'desc' } });
    return rows.map(toCoupon);
  }

  /** Reemplaza la lista. Los usos los cuenta el servidor: el valor que envía el panel no los pisa. */
  async saveCoupons(list: Omit<Coupon, 'id' | 'uses'>[]): Promise<Coupon[]> {
    if (list.some((c) => !/^[A-Z0-9-]{3,20}$/.test(c.code)))
      throw apiError(422, 'Los códigos llevan de 3 a 20 letras mayúsculas, números o guiones.');
    if (new Set(list.map((c) => c.code)).size !== list.length) throw apiError(422, 'Hay dos cupones con el mismo código.');
    if (list.some((c) => c.type === 'PERCENT' && (c.value <= 0 || c.value > 90)))
      throw apiError(422, 'El porcentaje debe estar entre 1 y 90.');
    if (list.some((c) => c.type === 'FIXED' && c.value <= 0)) throw apiError(422, 'El valor del cupón debe ser mayor a cero.');
    if (list.some((c) => new Date(c.endsAt) <= new Date(c.startsAt)))
      throw apiError(422, 'Cada cupón debe terminar después de empezar.');
    await this.prisma.$transaction(async (tx) => {
      await tx.coupon.deleteMany({ where: { code: { notIn: list.map((c) => c.code) } } });
      for (const c of list) {
        const data = {
          type: c.type,
          value: c.value,
          startsAt: new Date(c.startsAt),
          endsAt: new Date(c.endsAt),
          maxUses: c.maxUses,
          minAmount: c.minAmount,
          active: c.active,
        };
        await tx.coupon.upsert({ where: { code: c.code }, create: { code: c.code, ...data }, update: data });
      }
    });
    return this.coupons();
  }

  async saveSettings(s: Settings): Promise<Settings> {
    if (!/^57\d{10}$/.test(s.whatsapp))
      throw apiError(422, 'El WhatsApp va con indicativo 57 y 10 dígitos, sin espacios: 573001234567.');
    if (!(s.reserveHours >= 1 && s.reserveHours <= 168)) throw apiError(422, 'La reserva debe durar entre 1 y 168 horas.');
    return this.config.save(CONFIG_KEYS.settings, s);
  }

  async users(): Promise<StaffUser[]> {
    const rows = await this.prisma.user.findMany({ where: { role: { not: 'CLIENTE' } }, orderBy: { createdAt: 'asc' } });
    return rows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      ...(u.phone ? { phone: u.phone } : {}),
      role: u.role,
      active: u.active,
      createdAt: u.createdAt.toISOString(),
    }));
  }

  async createUser(b: { name: string; email: string; role: 'ADMIN' | 'VENDEDOR'; password: string }): Promise<User> {
    const email = b.email.trim().toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) throw apiError(409, 'Ya existe un usuario con ese correo.');
    const u = await this.prisma.user.create({
      data: { name: b.name.trim(), email, role: b.role, passwordHash: await this.passwords.hash(b.password) },
    });
    return { id: u.id, name: u.name, email: u.email, role: u.role };
  }

  async updateUser(id: string, b: { role?: 'ADMIN' | 'VENDEDOR'; active?: boolean }, me: AuthUser): Promise<void> {
    const u = /^[0-9a-f-]{36}$/i.test(id) ? await this.prisma.user.findFirst({ where: { id, role: { not: 'CLIENTE' } } }) : null;
    if (!u) throw apiError(404, 'No existe ese usuario.');
    if (u.id === me.id) throw apiError(422, 'No puedes cambiar tu propio rol ni desactivarte.');
    if (b.role) await this.prisma.user.update({ where: { id }, data: { role: b.role } });
    if (b.active !== undefined) await this.setActive(id, b.active);
  }

  private async setActive(userId: string, active: boolean) {
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { active } }),
      ...(active
        ? []
        : [this.prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } })]),
    ]);
  }
}
