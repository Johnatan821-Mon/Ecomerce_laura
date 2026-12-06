import { Inject, Injectable } from '@nestjs/common';
import { productInclude, toProduct, toVariant } from '../catalog/product-view.js';
import type { AuthUser } from '../common/auth.types.js';
import { apiError } from '../common/errors.js';
import type { Category, Goal, InventoryRow, Product, StockMovement, Variant } from '../domain/types.js';
import type { Prisma } from '../generated/prisma/client.js';
import { InventoryService } from '../inventory/inventory.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

type Tx = Prisma.TransactionClient;
const SLUG = /^[a-z0-9-]+$/;
const isUuid = (id?: string): id is string => !!id && /^[0-9a-f-]{36}$/i.test(id);

/** Producto como lo envía el formulario del panel. Stock, lotes, ventas y fecha los pone el servidor. */
export type ProductInput = Omit<Product, 'id' | 'soldCount' | 'createdAt' | 'variants'> & {
  variants: (Omit<Variant, 'id' | 'stock' | 'lots'> & { id?: string })[];
};

@Injectable()
export class AdminCatalogService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(InventoryService) private readonly stock: InventoryService,
  ) {}

  /** El panel ve también los productos inactivos. */
  async products(): Promise<Product[]> {
    const rows = await this.prisma.product.findMany({ include: productInclude, orderBy: { createdAt: 'asc' } });
    return rows.map(toProduct);
  }

  async createProduct(p: ProductInput): Promise<Product> {
    const categoryId = await this.validate(p);
    const goalIds = await this.goalIds(p.goalSlugs);
    const row = await this.prisma.product.create({
      data: {
        ...this.fields(p),
        categoryId,
        goals: { create: goalIds.map((goalId, position) => ({ goalId, position })) },
        variants: { create: p.variants.map((v, position) => ({ ...this.variantFields(v), position })) },
      },
      include: productInclude,
    });
    return toProduct(row);
  }

  /** El stock y los lotes solo cambian desde Inventario: aquí se conservan. */
  async updateProduct(id: string, p: ProductInput): Promise<Product> {
    const prev = isUuid(id) ? await this.prisma.product.findUnique({ where: { id }, include: { variants: true } }) : null;
    if (!prev) throw apiError(404, 'No existe ese producto.');
    const keep = new Set(p.variants.map((v) => v.id).filter((v): v is string => !!v && prev.variants.some((x) => x.id === v)));
    const removed = prev.variants.filter((v) => !keep.has(v.id));
    if (removed.some((v) => v.stock > 0))
      throw apiError(422, 'No puedes quitar una presentación que tiene stock. Ajusta el inventario primero.');
    const categoryId = await this.validate(p, id);
    const goalIds = await this.goalIds(p.goalSlugs);

    await this.prisma.$transaction(async (tx) => {
      await tx.variant.deleteMany({ where: { id: { in: removed.map((v) => v.id) } } });
      for (const [position, v] of p.variants.entries()) {
        const data = { ...this.variantFields(v), position };
        if (v.id && keep.has(v.id)) await tx.variant.update({ where: { id: v.id }, data });
        else await tx.variant.create({ data: { ...data, productId: id } });
      }
      await tx.productGoal.deleteMany({ where: { productId: id } });
      await tx.productGoal.createMany({ data: goalIds.map((goalId, position) => ({ productId: id, goalId, position })) });
      await tx.product.update({ where: { id }, data: { ...this.fields(p), categoryId } });
    });
    return toProduct(await this.prisma.product.findUniqueOrThrow({ where: { id }, include: productInclude }));
  }

  async saveCategories(list: (Omit<Category, 'id'> & { id?: string })[]): Promise<Category[]> {
    if (list.some((c) => !c.name.trim() || !SLUG.test(c.slug))) throw apiError(422, 'Cada categoría necesita nombre y una URL válida.');
    if (new Set(list.map((c) => c.slug)).size !== list.length) throw apiError(422, 'Hay dos categorías con la misma URL.');
    const existing = await this.prisma.category.findMany();
    const kept = new Set(list.map((c) => c.id).filter(isUuid));
    const removed = existing.filter((c) => !kept.has(c.id));
    const orphan = await this.prisma.product.findFirst({ where: { categoryId: { in: removed.map((c) => c.id) } } });
    if (orphan)
      throw apiError(422, `No puedes quitar la categoría de “${orphan.name}”. Cambia sus productos de categoría primero.`);

    await this.prisma.$transaction(async (tx) => {
      await tx.category.deleteMany({ where: { id: { in: removed.map((c) => c.id) } } });
      await this.freeSlugs(tx, 'category', list);
      for (const c of list) {
        const data = { name: c.name.trim(), slug: c.slug, image: c.image || null, order: c.order, requiresInvima: c.requiresInvima };
        if (isUuid(c.id) && existing.some((x) => x.id === c.id)) await tx.category.update({ where: { id: c.id }, data });
        else await tx.category.create({ data });
      }
    });
    const rows = await this.prisma.category.findMany({ orderBy: { order: 'asc' } });
    return rows.map((c) => ({ ...c, image: c.image ?? undefined }));
  }

  /** Quitar un objetivo lo quita también de los productos que lo tenían. */
  async saveGoals(list: (Omit<Goal, 'id'> & { id?: string })[]): Promise<Goal[]> {
    if (list.some((g) => !g.name.trim() || !SLUG.test(g.slug))) throw apiError(422, 'Cada objetivo necesita nombre y una URL válida.');
    if (new Set(list.map((g) => g.slug)).size !== list.length) throw apiError(422, 'Hay dos objetivos con la misma URL.');
    const existing = await this.prisma.goal.findMany();
    const kept = new Set(list.map((g) => g.id).filter(isUuid));
    await this.prisma.$transaction(async (tx) => {
      await tx.goal.deleteMany({ where: { id: { in: existing.filter((g) => !kept.has(g.id)).map((g) => g.id) } } });
      await this.freeSlugs(tx, 'goal', list);
      for (const g of list) {
        const data = { name: g.name.trim(), slug: g.slug, order: g.order };
        if (isUuid(g.id) && existing.some((x) => x.id === g.id)) await tx.goal.update({ where: { id: g.id }, data });
        else await tx.goal.create({ data });
      }
    });
    return this.prisma.goal.findMany({ orderBy: { order: 'asc' } });
  }

  async inventory(): Promise<InventoryRow[]> {
    const rows = await this.prisma.product.findMany({ include: productInclude, orderBy: { createdAt: 'asc' } });
    return rows.flatMap((p) =>
      p.variants.map((v) => ({ productId: p.id, productName: p.name, categorySlug: p.category.slug, variant: toVariant(v) })),
    );
  }

  async movements(): Promise<StockMovement[]> {
    const rows = await this.prisma.stockMovement.findMany({ orderBy: { at: 'desc' }, take: 300 });
    return rows.map((m) => ({
      id: m.id,
      variantId: m.variantId,
      productName: m.productName,
      variantLabel: m.variantLabel,
      delta: m.delta,
      reason: m.reason,
      ...(m.lotCode ? { lotCode: m.lotCode } : {}),
      at: m.at.toISOString(),
      by: m.by,
    }));
  }

  /** Entrada con lote (compra) o ajuste (conteo, daño, vencimiento). Siempre con motivo e historial. */
  async adjust(b: { variantId: string; delta: number; reason: string; lot?: { code: string; expiresAt: string } }, by: AuthUser) {
    const v = isUuid(b.variantId) ? await this.prisma.variant.findUnique({ where: { id: b.variantId } }) : null;
    if (!v) throw apiError(404, 'No existe esa presentación.');
    if (v.stock + b.delta < 0) throw apiError(422, `Solo hay ${v.stock} unidades para descontar.`);
    await this.prisma.$transaction(async (tx) => {
      const lotCode = b.lot?.code.trim();
      if (b.delta > 0 && lotCode && b.lot) {
        await tx.lot.upsert({
          where: { variantId_code: { variantId: v.id, code: lotCode } },
          create: { variantId: v.id, code: lotCode, expiresAt: new Date(b.lot.expiresAt), quantity: b.delta },
          update: { quantity: { increment: b.delta } },
        });
        await tx.variant.update({ where: { id: v.id }, data: { stock: { increment: b.delta } } });
        await this.stock.log(tx, v.id, b.delta, b.reason.trim(), by.name, lotCode);
      } else {
        await this.stock.move(tx, v.id, b.delta, b.reason.trim(), by.name);
      }
    });
    const row = await this.prisma.variant.findUniqueOrThrow({
      where: { id: v.id },
      include: { lots: { orderBy: { expiresAt: 'asc' } } },
    });
    return toVariant(row);
  }

  /** Reglas del plan §4.7 (las mismas del backend simulado). Devuelve el id de la categoría. */
  private async validate(p: ProductInput, id?: string): Promise<string> {
    if (!p.name?.trim()) throw apiError(422, 'El producto necesita nombre.');
    if (!SLUG.test(p.slug)) throw apiError(422, 'La URL solo admite minúsculas, números y guiones.');
    const sameSlug = await this.prisma.product.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (sameSlug && sameSlug.id !== id) throw apiError(422, 'Ya existe un producto con esa URL.');
    const cat = await this.prisma.category.findUnique({ where: { slug: p.categorySlug } });
    if (!cat) throw apiError(422, 'Elige una categoría.');
    if (!p.variants.length) throw apiError(422, 'Agrega al menos una presentación.');
    for (const v of p.variants) {
      if (!v.size.trim()) throw apiError(422, 'Cada presentación necesita tamaño o contenido.');
      if (!(v.price > 0)) throw apiError(422, 'Cada presentación necesita un precio mayor a cero.');
      if (v.previousPrice !== undefined && v.previousPrice !== null && v.previousPrice <= v.price)
        throw apiError(422, 'El precio anterior debe ser mayor que el actual; si no hubo rebaja real, déjalo vacío.');
    }
    const skus = p.variants.map((v) => v.sku.trim());
    if (skus.some((s) => !s) || new Set(skus).size !== skus.length)
      throw apiError(422, 'Cada presentación necesita un código (SKU) distinto.');
    const ownIds = p.variants.map((v) => v.id).filter(isUuid);
    const taken = await this.prisma.variant.findFirst({
      where: { sku: { in: skus }, NOT: { id: { in: ownIds } }, ...(id ? { productId: { not: id } } : {}) },
    });
    if (taken) throw apiError(422, `El código ${taken.sku} ya lo usa otro producto.`);
    if (p.active && cat.requiresInvima && !p.invima?.trim())
      throw apiError(422, `Los productos de ${cat.name} necesitan registro sanitario INVIMA para activarse.`);
    return cat.id;
  }

  private async goalIds(slugs: string[]): Promise<string[]> {
    const goals = await this.prisma.goal.findMany({ where: { slug: { in: slugs } } });
    return slugs.flatMap((s) => goals.find((g) => g.slug === s)?.id ?? []);
  }

  private fields(p: ProductInput) {
    const txt = (v?: string) => v?.trim() || null;
    return {
      slug: p.slug,
      name: p.name.trim(),
      brand: p.brand.trim(),
      description: p.description ?? '',
      benefits: p.benefits ?? [],
      usage: p.usage ?? '',
      ingredients: p.ingredients ?? '',
      warnings: p.warnings ?? '',
      invima: txt(p.invima),
      legend: txt(p.legend),
      servingSize: txt(p.servingSize),
      nutrition: p.nutrition?.length ? (p.nutrition as unknown as Prisma.InputJsonValue) : undefined,
      images: p.images ?? [],
      tags: p.tags ?? [],
      active: p.active,
      featured: p.featured,
      seoTitle: txt(p.seoTitle),
      seoDescription: txt(p.seoDescription),
    };
  }

  private variantFields(v: ProductInput['variants'][number]) {
    return {
      sku: v.sku.trim(),
      flavor: v.flavor?.trim() || null,
      size: v.size.trim(),
      price: v.price,
      previousPrice: v.previousPrice ?? null,
      weightGrams: v.weightGrams ?? 0,
    };
  }

  /** Antes de renombrar, aparta los slugs para que intercambiar dos URLs no choque con la restricción única. */
  private async freeSlugs(tx: Tx, model: 'category' | 'goal', list: { id?: string }[]) {
    const ids = list.map((x) => x.id).filter(isUuid);
    for (const id of ids) {
      const data = { slug: `__tmp-${id}` };
      if (model === 'category') await tx.category.updateMany({ where: { id }, data });
      else await tx.goal.updateMany({ where: { id }, data });
    }
  }
}
