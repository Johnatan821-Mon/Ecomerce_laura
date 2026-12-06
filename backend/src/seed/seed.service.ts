import { Inject, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { PasswordService } from '../auth/password.service.js';
import { ENV, type Env } from '../config/env.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CONFIG_KEYS } from '../store/store-config.js';
import {
  categories,
  goals,
  seedContent,
  seedCoupons,
  seedOrders,
  seedProducts,
  seedSettings,
  seedUsers,
  seedZones,
} from './demo.data.js';

/**
 * Al arrancar:
 *  1. Configuración y contenido de la tienda: si no existen, los textos provisionales (la tienda no abre sin ellos).
 *  2. Administrador inicial (ADMIN_EMAIL + ADMIN_PASSWORD) si todavía no hay ninguno.
 *  3. Con SEED_DEMO_DATA y la base sin productos: los datos de ejemplo del backend simulado del frontend.
 * Todo es idempotente: reiniciar la API no duplica nada.
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly log = new Logger('Seed');

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(PasswordService) private readonly passwords: PasswordService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async onApplicationBootstrap() {
    await this.ensureConfig();
    await this.ensureAdmin();
    if (this.env.SEED_DEMO_DATA && (await this.prisma.product.count()) === 0) await this.seedDemo();
  }

  private async ensureConfig() {
    const defaults: [string, unknown][] = [
      [CONFIG_KEYS.settings, seedSettings],
      [CONFIG_KEYS.content, seedContent],
    ];
    for (const [key, value] of defaults) {
      await this.prisma.storeConfig.upsert({
        where: { key },
        create: { key, value: value as Prisma.InputJsonValue },
        update: {},
      });
    }
  }

  private async ensureAdmin() {
    const email = this.env.ADMIN_EMAIL.trim().toLowerCase();
    if (!email || !this.env.ADMIN_PASSWORD) return;
    if (await this.prisma.user.count({ where: { role: 'ADMIN' } })) return;
    await this.prisma.user.upsert({
      where: { email },
      create: {
        email,
        name: this.env.ADMIN_NAME,
        role: 'ADMIN',
        passwordHash: await this.passwords.hash(this.env.ADMIN_PASSWORD),
      },
      update: { role: 'ADMIN', active: true },
    });
    this.log.log(`Administrador inicial creado: ${email}`);
  }

  private async seedDemo() {
    const passwordHash = await this.passwords.hash(this.env.SEED_DEMO_PASSWORD);
    const products = seedProducts();
    const orders = seedOrders(products);

    await this.prisma.$transaction(
      async (tx) => {
        const catId = new Map<string, string>();
        for (const c of categories) {
          const row = await tx.category.create({
            data: { name: c.name, slug: c.slug, order: c.order, requiresInvima: c.requiresInvima },
          });
          catId.set(c.slug, row.id);
        }
        const goalId = new Map<string, string>();
        for (const g of goals) {
          const row = await tx.goal.create({ data: { name: g.name, slug: g.slug, order: g.order } });
          goalId.set(g.slug, row.id);
        }

        // Los ids de ejemplo (p1, p1v1…) pasan a UUID: los pedidos de ejemplo se reescriben con este mapa.
        const ids = new Map<string, string>();
        for (const p of products) {
          const row = await tx.product.create({
            data: {
              slug: p.slug,
              name: p.name,
              brand: p.brand,
              categoryId: catId.get(p.categorySlug)!,
              description: p.description,
              benefits: p.benefits,
              usage: p.usage,
              ingredients: p.ingredients,
              warnings: p.warnings,
              invima: p.invima ?? null,
              legend: p.legend ?? null,
              servingSize: p.servingSize ?? null,
              nutrition: (p.nutrition ?? undefined) as Prisma.InputJsonValue | undefined,
              images: p.images,
              tags: p.tags,
              active: p.active,
              featured: p.featured,
              soldCount: p.soldCount,
              createdAt: new Date(p.createdAt),
              goals: { create: p.goalSlugs.map((slug, position) => ({ goalId: goalId.get(slug)!, position })) },
              variants: {
                create: p.variants.map((v, position) => ({
                  sku: v.sku,
                  flavor: v.flavor ?? null,
                  size: v.size,
                  price: v.price,
                  previousPrice: v.previousPrice ?? null,
                  stock: v.stock,
                  weightGrams: v.weightGrams,
                  position,
                  lots: {
                    create: v.lots.map((l) => ({ code: l.code, expiresAt: new Date(l.expiresAt), quantity: l.quantity })),
                  },
                })),
              },
            },
            include: { variants: { orderBy: { position: 'asc' } } },
          });
          ids.set(p.id, row.id);
          p.variants.forEach((v, i) => ids.set(v.id, row.variants[i].id));
        }

        const userId = new Map<string, string>();
        for (const u of seedUsers) {
          const row = await tx.user.create({
            data: { email: u.email, name: u.name, phone: u.phone ?? null, role: u.role, passwordHash },
          });
          userId.set(u.id, row.id);
        }

        await tx.shippingZone.createMany({
          data: seedZones.map((z) => ({ department: z.department, city: z.city ?? null, price: z.price, days: z.days })),
        });
        await tx.coupon.createMany({
          data: seedCoupons.map((c) => ({
            code: c.code,
            type: c.type,
            value: c.value,
            startsAt: new Date(c.startsAt),
            endsAt: new Date(c.endsAt),
            maxUses: c.maxUses,
            uses: c.uses,
            minAmount: c.minAmount,
            active: c.active,
          })),
        });

        for (const o of orders) {
          await tx.order.create({
            data: {
              number: Number(o.code.slice(3)),
              code: o.code,
              status: o.status,
              source: o.source,
              userId: o.userId ? userId.get(o.userId) : null,
              subtotal: o.subtotal,
              shipping: o.shipping,
              discount: o.discount,
              total: o.total,
              address: o.address as unknown as Prisma.InputJsonValue,
              phone: o.address.phone.replace(/\D/g, ''),
              paymentMethod: o.paymentMethod ?? null,
              carrier: o.carrier ?? null,
              trackingNumber: o.trackingNumber ?? null,
              createdAt: new Date(o.createdAt),
              expiresAt: new Date(o.expiresAt),
              lines: {
                create: o.lines.map((l, position) => ({
                  productId: ids.get(l.productId)!,
                  variantId: ids.get(l.variantId)!,
                  slug: l.slug,
                  name: l.name,
                  variantLabel: l.variantLabel,
                  quantity: l.quantity,
                  unitPrice: l.unitPrice,
                  position,
                })),
              },
              events: {
                create: o.history.map((e) => ({ status: e.status, by: e.by, note: e.note ?? null, at: new Date(e.at) })),
              },
            },
          });
        }
        // Los pedidos de ejemplo llevan número explícito: la secuencia sigue desde el último.
        await tx.$executeRaw`SELECT setval(pg_get_serial_sequence('orders', 'number'), (SELECT MAX("number") FROM "orders"))`;
      },
      { timeout: 60_000 },
    );
    this.log.log(`Datos de ejemplo: ${products.length} productos, ${orders.length} pedidos, ${seedUsers.length} usuarios.`);
  }
}
