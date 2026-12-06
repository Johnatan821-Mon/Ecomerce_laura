import { Inject, Injectable } from '@nestjs/common';
import { facetsOf, filterProducts, parseCatalogParams, sortProducts } from '../domain/catalog.js';
import type { CatalogPage, Category, Goal, Product, ProductDetail } from '../domain/types.js';
import { apiError } from '../common/errors.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { productInclude, toProduct } from './product-view.js';

const PAGE_SIZE = 24;
// El prerender de fichas pide todo el catálogo de una vez (`limite=10000`).
const MAX_PAGE_SIZE = 10_000;

/**
 * Catálogo público. Filtra y ordena con las mismas funciones del frontend (`domain/catalog.ts`) sobre los
 * productos activos: el catálogo de una tienda así son decenas o pocos cientos de productos, y así los
 * resultados coinciden exactamente con lo que el frontend ya probó. Si crece a miles, pasar los filtros a SQL.
 */
@Injectable()
export class CatalogService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async activeProducts(): Promise<Product[]> {
    const rows = await this.prisma.product.findMany({ where: { active: true }, include: productInclude });
    return rows.map(toProduct);
  }

  async list(query: Record<string, string | undefined>): Promise<CatalogPage> {
    const sp = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => typeof e[1] === 'string'));
    const p = parseCatalogParams(sp);
    const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(sp.get('limite')) || PAGE_SIZE));
    const all = await this.activeProducts();
    // Las facetas (marcas y rango de precio) no dependen de los filtros de marca y precio ya elegidos.
    const base = filterProducts(all, { ...p, marcas: [], min: undefined, max: undefined });
    const list = sortProducts(filterProducts(all, p), p.orden);
    const start = (p.pagina - 1) * pageSize;
    return {
      items: list.slice(start, start + pageSize),
      total: list.length,
      page: p.pagina,
      pageSize,
      facets: facetsOf(base),
    };
  }

  async detail(slug: string): Promise<ProductDetail> {
    const all = await this.activeProducts();
    const p = all.find((x) => x.slug === slug);
    if (!p) throw apiError(404, 'No encontramos ese producto. Puede que ya no esté disponible.');
    const related = sortProducts(
      all.filter(
        (x) =>
          x.id !== p.id &&
          (x.categorySlug === p.categorySlug || x.goalSlugs.some((g) => p.goalSlugs.includes(g))),
      ),
      'destacados',
    ).slice(0, 4);
    return { ...p, related };
  }

  async lookup(ids: string[]): Promise<Product[]> {
    const valid = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    if (!valid.length) return [];
    const rows = await this.prisma.product.findMany({
      where: { id: { in: valid }, active: true },
      include: productInclude,
    });
    return rows.map(toProduct);
  }

  async categories(): Promise<Category[]> {
    const rows = await this.prisma.category.findMany({ orderBy: { order: 'asc' } });
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      image: c.image ?? undefined,
      order: c.order,
      requiresInvima: c.requiresInvima,
    }));
  }

  goals(): Promise<Goal[]> {
    return this.prisma.goal.findMany({ orderBy: { order: 'asc' } });
  }
}
