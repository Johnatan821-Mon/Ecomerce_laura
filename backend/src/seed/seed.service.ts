import { Inject, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { PasswordService } from '../auth/password.service.js';
import { ENV, type Env } from '../config/env.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CONFIG_KEYS } from '../store/store-config.js';
import { catalogoVitaminas } from './catalogo-vitaminas.js';
import {
  INVIMA_PENDING,
  catalogProducts,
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

/** Precio provisional de las primeras versiones del catálogo (la base exige precio > 0). */
const CATALOG_PRICE_PENDING = 1;
const catalogSku = (i: number, j: number) => `HD-V${String(i + 1).padStart(3, '0')}-${j + 1}`;

/**
 * Al arrancar:
 *  1. Configuración y contenido de la tienda: si no existen, los textos provisionales (la tienda no abre sin ellos).
 *  2. Administrador inicial (ADMIN_EMAIL + ADMIN_PASSWORD) si todavía no hay ninguno.
 *  3. Con SEED_DEMO_DATA y la base sin productos: usuarios, pedidos y demás datos de ejemplo del frontend, con el
 *     catálogo real (en las pruebas e2e, con los productos ficticios).
 *  4. Con SEED_CATALOG: los productos del catálogo de vitaminas cuyo slug o SKU aún no existe, con el precio
 *     sugerido. De los que ya están solo cambia el precio provisional de $1; lo que el cliente edite se conserva.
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
    if (this.env.SEED_CATALOG) await this.ensureCatalog();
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

  private async ensureCatalog() {
    // Los que se sembraron con el precio provisional de $1 reciben el sugerido; un precio editado no se toca.
    for (const [i, e] of catalogoVitaminas.entries())
      for (const [j, price] of e.prices.entries())
        await this.prisma.variant.updateMany({
          where: { sku: catalogSku(i, j), price: CATALOG_PRICE_PENDING },
          data: { price },
        });

    const slugs = new Set((await this.prisma.product.findMany({ select: { slug: true } })).map((p) => p.slug));
    const skus = new Set((await this.prisma.variant.findMany({ select: { sku: true } })).map((v) => v.sku));
    // Por slug o por SKU: si el cliente le cambió el slug a un producto del catálogo, no se vuelve a crear.
    const missing = catalogoVitaminas.filter((e, i) => !slugs.has(e.slug) && !skus.has(catalogSku(i, 0)));
    if (!missing.length) return;

    await this.prisma.$transaction(
      async (tx) => {
        // Categorías y objetivos que usa el catálogo: se crean si faltan, con los datos de ejemplo.
        const catRows = new Map<string, { id: string; requiresInvima: boolean }>();
        for (const slug of new Set(missing.map((e) => e.categorySlug))) {
          const c = categories.find((x) => x.slug === slug);
          if (!c) throw new Error(`Catálogo: la categoría ${slug} no existe en los datos de ejemplo`);
          const row = await tx.category.upsert({
            where: { slug },
            create: { name: c.name, slug, order: c.order, requiresInvima: c.requiresInvima },
            update: {},
          });
          catRows.set(slug, row);
        }
        const goalId = new Map<string, string>();
        for (const slug of new Set(missing.flatMap((e) => e.goalSlugs))) {
          const g = goals.find((x) => x.slug === slug);
          if (!g) throw new Error(`Catálogo: el objetivo ${slug} no existe en los datos de ejemplo`);
          const row = await tx.goal.upsert({ where: { slug }, create: { name: g.name, slug, order: g.order }, update: {} });
          goalId.set(slug, row.id);
        }

        for (const e of missing) {
          const i = catalogoVitaminas.indexOf(e);
          const cat = catRows.get(e.categorySlug)!;
          const sizes = e.sizes.length ? e.sizes : ['Ver etiqueta'];
          await tx.product.create({
            data: {
              slug: e.slug,
              name: e.name,
              brand: e.brand,
              categoryId: cat.id,
              description: e.description,
              benefits: e.benefits,
              usage: e.usage,
              ingredients: e.ingredients,
              warnings: e.warnings,
              invima: cat.requiresInvima ? INVIMA_PENDING : null,
              servingSize: e.servingSize ?? null,
              nutrition: (e.nutrition ?? undefined) as Prisma.InputJsonValue | undefined,
              images: e.images,
              tags: [],
              active: true,
              featured: false,
              soldCount: 0,
              goals: { create: e.goalSlugs.map((slug, position) => ({ goalId: goalId.get(slug)!, position })) },
              variants: {
                create: sizes.map((size, position) => ({
                  sku: catalogSku(i, position),
                  size,
                  price: e.prices[position] ?? CATALOG_PRICE_PENDING,
                  // Stock inicial: 1 unidad en un lote "INICIAL" que vence en un año (se ajusta en el panel).
                  stock: 1,
                  weightGrams: 300,
                  position,
                  lots: {
                    create: [{ code: 'INICIAL', expiresAt: new Date(Date.now() + 365 * 86_400_000), quantity: 1 }],
                  },
                })),
              },
            },
          });
        }
      },
      { timeout: 60_000 },
    );
    this.log.log(`Catálogo: ${missing.length} productos agregados`);
  }

  private async seedDemo() {
    const passwordHash = await this.passwords.hash(this.env.SEED_DEMO_PASSWORD);
    // Las pruebas e2e usan los productos ficticios (stock y precios fijos); la demo, el catálogo real.
    const products = this.env.NODE_ENV === 'test' ? seedProducts() : catalogProducts();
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
