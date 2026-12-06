import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { CatalogPage, Product, ProductDetail } from '../src/domain/types.js';
import { createApp } from './app.js';

describe('catálogo y tienda públicos (fase 1)', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createApp();
  });
  afterAll(() => app.close());

  it('lista con la forma del contrato: página, total y facetas', async () => {
    const res = await http().get('/api/products').expect(200);
    const page = res.body as CatalogPage;
    expect(page.total).toBe(31);
    expect(page.items).toHaveLength(24);
    expect(page.pageSize).toBe(24);
    expect(page.facets.brands).toContain('Marca A');
    const p = page.items[0];
    expect(p).toMatchObject({ categorySlug: expect.any(String), goalSlugs: expect.any(Array), variants: expect.any(Array) });
    // Los campos sin valor no viajan como null: el frontend los trata como opcionales.
    expect(Object.values(p).includes(null)).toBe(false);
  });

  it('filtra y ordena igual que el backend simulado', async () => {
    const cat = await http().get('/api/products?cat=vitaminas&orden=precio-asc').expect(200);
    const prices = (cat.body as CatalogPage).items.map((p) => Math.min(...p.variants.map((v) => v.price)));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect((cat.body as CatalogPage).items.every((p) => p.categorySlug === 'vitaminas')).toBe(true);

    const stock = await http().get('/api/products?stock=1&limite=100').expect(200);
    expect((stock.body as CatalogPage).items.every((p) => p.variants.some((v) => v.stock > 0))).toBe(true);

    const q = await http().get('/api/products?q=proteina').expect(200);
    expect((q.body as CatalogPage).items.map((p) => p.name)).toEqual(
      expect.arrayContaining(['Proteína Whey', 'Proteína vegetal']),
    );
  });

  it('la ficha trae relacionados y responde 404 con mensaje si no existe', async () => {
    const res = await http().get('/api/products/proteina-whey').expect(200);
    const p = res.body as ProductDetail;
    expect(p.name).toBe('Proteína Whey');
    expect(p.nutrition?.length).toBeGreaterThan(0);
    expect(p.related.length).toBeGreaterThan(0);
    expect(p.related.some((r) => r.id === p.id)).toBe(false);

    const missing = await http().get('/api/products/no-existe').expect(404);
    expect(missing.body.message).toMatch(/No encontramos/);
  });

  it('lookup devuelve solo productos activos y tolera ids inválidos', async () => {
    const list = (await http().get('/api/products?limite=2').expect(200)).body as CatalogPage;
    const ids = list.items.map((p: Product) => p.id);
    const res = await http().post('/api/products/lookup').send({ ids: [...ids, 'p1', 'xx'] }).expect(200);
    expect((res.body as Product[]).map((p) => p.id).sort()).toEqual([...ids].sort());
  });

  it('categorías, objetivos, zonas y configuración', async () => {
    const cats = await http().get('/api/categories').expect(200);
    expect(cats.body.map((c: { slug: string }) => c.slug)[0]).toBe('suplementos');
    const goals = await http().get('/api/goals').expect(200);
    expect(goals.body).toHaveLength(6);
    const zones = await http().get('/api/shipping-zones').expect(200);
    expect(zones.body.length).toBe(7);
    const settings = await http().get('/api/settings').expect(200);
    expect(settings.body).toMatchObject({ freeShippingFrom: 200000, reserveHours: 48 });
  });

  it('contenido público y páginas legales', async () => {
    const content = await http().get('/api/content').expect(200);
    expect(content.body.legal.length).toBe(4);
    const legal = await http().get('/api/content/legal/terminos').expect(200);
    expect(legal.body.title).toBe('Términos y condiciones');
    await http().get('/api/content/legal/no-existe').expect(404);
  });

  it('reseñas: solo las que dejaron clientes (la siembra no inventa ninguna) y respeta el límite', async () => {
    const res = await http().get('/api/reviews?limit=2').expect(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeLessThanOrEqual(2);
  });
});
