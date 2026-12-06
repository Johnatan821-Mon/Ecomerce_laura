import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Category, Coupon, Customer, Dashboard, Goal, Order, Product, Settings, SiteContent } from '../src/domain/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createApp, login, USERS } from './app.js';

type Auth = { Authorization: string };

const address = {
  fullName: 'Cliente WhatsApp',
  phone: '3157778899',
  department: 'Bogotá D. C.',
  city: 'Bogotá',
  address: 'Calle 80 # 15-20',
};

/** Producto válido para crear desde el panel, con SKU propio de estas pruebas. */
const newProduct = (over: Partial<Product> = {}) => ({
  slug: 'producto-de-prueba-panel',
  name: 'Producto de prueba panel',
  brand: 'Marca Panel',
  categorySlug: 'snacks-saludables',
  goalSlugs: ['energia'],
  description: 'Descripción',
  benefits: [],
  usage: '',
  ingredients: '',
  warnings: '',
  images: [],
  tags: [],
  variants: [{ sku: 'PANEL-1', size: '100 g', price: 20000, weightGrams: 100 }],
  active: true,
  featured: false,
  ...over,
});

describe('panel de administración (fase 5)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let admin: Auth;
  let vendedor: Auth;
  let cliente: Auth;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
    admin = await login(app, USERS.admin);
    vendedor = await login(app, USERS.vendedor);
    cliente = await login(app, USERS.cliente);
  });
  afterAll(() => app.close());

  it('roles: el cliente no entra; el vendedor opera pedidos pero no toca precios ni configuración', async () => {
    const no = await http().get('/api/admin/dashboard').set(cliente).expect(403);
    expect(no.body.message).toBe('Tu rol no tiene permiso para esta acción.');
    await http().get('/api/admin/dashboard').expect(401);
    await http().get('/api/admin/orders').set(vendedor).expect(200);
    await http().get('/api/admin/products').set(vendedor).expect(200);
    await http().post('/api/admin/products').set(vendedor).send(newProduct()).expect(403);
    await http().get('/api/admin/coupons').set(vendedor).expect(403);
    await http().get('/api/admin/users').set(vendedor).expect(403);
  });

  it('resumen con la forma del contrato y 30 días de ventas', async () => {
    const d = (await http().get('/api/admin/dashboard').set(vendedor).expect(200)).body as Dashboard;
    expect(d.salesByDay).toHaveLength(30);
    expect(d.monthSales).toBeGreaterThan(0);
    expect(d.topProducts.length).toBeGreaterThan(0);
    expect(d.lowStock.every((l, i, a) => i === 0 || a[i - 1].stock <= l.stock)).toBe(true);
  });

  it('lista y filtra pedidos por estado y búsqueda', async () => {
    const all = (await http().get('/api/admin/orders').set(admin).expect(200)).body as Order[];
    expect(all.length).toBeGreaterThanOrEqual(24);
    const delivered = (await http().get('/api/admin/orders?estado=ENTREGADO').set(admin).expect(200)).body as Order[];
    expect(delivered.every((o) => o.status === 'ENTREGADO')).toBe(true);
    const byCode = (await http().get('/api/admin/orders?q=hd-00001').set(admin).expect(200)).body as Order[];
    expect(byCode.map((o) => o.code)).toContain('HD-00001');
    const byName = (await http().get('/api/admin/orders?q=ejemplo dos').set(admin).expect(200)).body as Order[];
    expect(byName.length).toBeGreaterThan(0);
  });

  it('pedido manual: reserva stock, puede nacer confirmado y respeta el stock', async () => {
    const v = await prisma.variant.findFirstOrThrow({ where: { sku: 'HD-024-1' } }); // Infusión de manzanilla, 45 u.
    const before = v.stock;
    const res = await http()
      .post('/api/admin/orders')
      .set(vendedor)
      .send({
        lines: [{ variantId: v.id, quantity: 3 }],
        address,
        shipping: 12000,
        discount: 5000,
        status: 'CONFIRMADO',
        internalNote: 'Cliente frecuente',
      })
      .expect(201);
    const o = res.body as Order;
    expect(o).toMatchObject({ source: 'MANUAL', status: 'CONFIRMADO', shipping: 12000, discount: 5000, internalNote: 'Cliente frecuente' });
    expect(o.total).toBe(3 * v.price - 5000 + 12000);
    expect(o.history.map((h) => h.status)).toEqual(['ENVIADO_WHATSAPP', 'CONFIRMADO']);
    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(before - 3);

    const over = await http()
      .post('/api/admin/orders')
      .set(vendedor)
      .send({ lines: [{ variantId: v.id, quantity: 999 }], address, shipping: 0, discount: 0, status: 'ENVIADO_WHATSAPP' })
      .expect(422);
    expect(over.body.message).toMatch(/hay \d+ unidades/);
  });

  it('flujo de estados con sus requisitos; cancelar devuelve el stock', async () => {
    const v = await prisma.variant.findFirstOrThrow({ where: { sku: 'HD-025-1' } });
    const created = (
      await http()
        .post('/api/admin/orders')
        .set(admin)
        .send({ lines: [{ variantId: v.id, quantity: 2 }], address, shipping: 0, discount: 0, status: 'ENVIADO_WHATSAPP' })
        .expect(201)
    ).body as Order;
    const code = created.code;
    const patch = (b: object, status = 200) => http().patch(`/api/admin/orders/${code}`).set(vendedor).send(b).expect(status);

    await patch({ status: 'DESPACHADO' }, 422); // salto no permitido
    await patch({ status: 'CONFIRMADO', note: 'Confirmado por WhatsApp' });
    const noPay = await patch({ status: 'PAGADO' }, 422);
    expect(noPay.body.message).toMatch(/forma de pago/);
    await patch({ status: 'PAGADO', paymentMethod: 'Transferencia' });
    await patch({ status: 'EN_PREPARACION' });
    const noGuide = await patch({ status: 'DESPACHADO', carrier: 'Transportadora' }, 422);
    expect(noGuide.body.message).toMatch(/número de guía/);
    const shipped = (await patch({ status: 'DESPACHADO', carrier: 'Transportadora', trackingNumber: 'G123' })).body as Order;
    expect(shipped).toMatchObject({ status: 'DESPACHADO', carrier: 'Transportadora', trackingNumber: 'G123' });
    expect(shipped.history.at(-1)?.by).toBe('Vendedor de prueba');
    await patch({ status: 'CANCELADO' }, 422); // despachado ya no se cancela

    // Otro pedido: cancelar devuelve las unidades.
    const stockBefore = (await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock;
    const other = (
      await http()
        .post('/api/admin/orders')
        .set(admin)
        .send({ lines: [{ variantId: v.id, quantity: 2 }], address, shipping: 0, discount: 0, status: 'ENVIADO_WHATSAPP' })
        .expect(201)
    ).body as Order;
    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(stockBefore - 2);
    await http().patch(`/api/admin/orders/${other.code}`).set(admin).send({ status: 'CANCELADO' }).expect(200);
    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(stockBefore);
  });

  it('crea productos con las reglas del plan y edita sin tocar stock ni lotes', async () => {
    const invima = await http()
      .post('/api/admin/products')
      .set(admin)
      .send(newProduct({ categorySlug: 'vitaminas' }))
      .expect(422);
    expect(invima.body.message).toMatch(/INVIMA/);
    const prev = await http()
      .post('/api/admin/products')
      .set(admin)
      .send(newProduct({ variants: [{ sku: 'PANEL-1', size: '100 g', price: 20000, previousPrice: 18000, weightGrams: 0 } as never] }))
      .expect(422);
    expect(prev.body.message).toMatch(/precio anterior/);
    const dupSku = await http()
      .post('/api/admin/products')
      .set(admin)
      .send(newProduct({ variants: [{ sku: 'HD-001-1', size: '1', price: 1000, weightGrams: 0 } as never] }))
      .expect(422);
    expect(dupSku.body.message).toMatch(/ya lo usa otro producto/);

    const created = (await http().post('/api/admin/products').set(admin).send(newProduct()).expect(201)).body as Product;
    expect(created).toMatchObject({ slug: 'producto-de-prueba-panel', soldCount: 0, goalSlugs: ['energia'] });
    expect(created.variants[0]).toMatchObject({ stock: 0, lots: [] });
    await http().post('/api/admin/products').set(admin).send(newProduct()).expect(422); // misma URL

    // Entra mercancía con lote y luego se edita el producto: el stock se conserva.
    const vId = created.variants[0].id;
    const adj = await http()
      .post('/api/admin/inventory/adjust')
      .set(vendedor)
      .send({ variantId: vId, delta: 12, reason: 'Compra a proveedor', lot: { code: 'LP-1', expiresAt: '2027-06-30' } })
      .expect(200);
    expect(adj.body).toMatchObject({ stock: 12, lots: [{ code: 'LP-1', quantity: 12 }] });

    const edited = (
      await http()
        .put(`/api/admin/products/${created.id}`)
        .set(admin)
        .send({
          ...newProduct({ name: 'Producto editado', goalSlugs: ['descanso', 'energia'] }),
          variants: [
            { id: vId, sku: 'PANEL-1', size: '100 g', price: 22000, previousPrice: 25000, weightGrams: 100, stock: 999 },
            { sku: 'PANEL-2', size: '250 g', price: 40000, weightGrams: 250 },
          ],
        })
        .expect(200)
    ).body as Product;
    expect(edited.name).toBe('Producto editado');
    expect(edited.goalSlugs).toEqual(['descanso', 'energia']);
    expect(edited.variants[0]).toMatchObject({ id: vId, stock: 12, price: 22000, previousPrice: 25000 });
    expect(edited.variants[1]).toMatchObject({ sku: 'PANEL-2', stock: 0 });

    const removeWithStock = await http()
      .put(`/api/admin/products/${created.id}`)
      .set(admin)
      .send({ ...newProduct(), variants: [{ sku: 'PANEL-2', id: edited.variants[1].id, size: '250 g', price: 40000, weightGrams: 0 }] })
      .expect(422);
    expect(removeWithStock.body.message).toMatch(/tiene stock/);

    // Inactivo: desaparece de la tienda pero sigue en el panel.
    await http().put(`/api/admin/products/${created.id}`).set(admin).send({ ...edited, active: false }).expect(200);
    await http().get(`/api/products/${created.slug}`).expect(404);
    const panel = (await http().get('/api/admin/products').set(vendedor).expect(200)).body as Product[];
    expect(panel.some((p) => p.id === created.id && !p.active)).toBe(true);
  });

  it('ajustes de inventario: no deja stock negativo y queda en el historial', async () => {
    const v = await prisma.variant.findFirstOrThrow({ where: { sku: 'HD-027-1' } }); // Cacao en polvo, 15 u.
    const neg = await http()
      .post('/api/admin/inventory/adjust')
      .set(vendedor)
      .send({ variantId: v.id, delta: -(v.stock + 1), reason: 'Conteo' })
      .expect(422);
    expect(neg.body.message).toBe(`Solo hay ${v.stock} unidades para descontar.`);
    await http().post('/api/admin/inventory/adjust').set(vendedor).send({ variantId: v.id, delta: 0, reason: 'x' }).expect(422);
    await http().post('/api/admin/inventory/adjust').set(vendedor).send({ variantId: v.id, delta: -1, reason: 'Producto dañado' }).expect(200);
    const movs = (await http().get('/api/admin/inventory/movements').set(vendedor).expect(200)).body as { reason: string; by: string }[];
    expect(movs[0]).toMatchObject({ reason: 'Producto dañado', by: 'Vendedor de prueba' });
    const inv = (await http().get('/api/admin/inventory').set(vendedor).expect(200)).body as { variant: { id: string } }[];
    expect(inv.some((r) => r.variant.id === v.id)).toBe(true);
  });

  it('categorías: no se quita una con productos; se crean, renombran e intercambian URLs', async () => {
    const cats = (await http().get('/api/categories').expect(200)).body as Category[];
    const without = cats.filter((c) => c.slug !== 'vitaminas');
    const blocked = await http().put('/api/admin/categories').set(admin).send(without).expect(422);
    expect(blocked.body.message).toMatch(/No puedes quitar la categoría/);

    const added = (
      await http()
        .put('/api/admin/categories')
        .set(admin)
        .send([
          ...cats,
          { name: 'Temporal A', slug: 'temporal-a', order: 90, requiresInvima: false },
          { name: 'Temporal B', slug: 'temporal-b', order: 91, requiresInvima: false },
        ])
        .expect(200)
    ).body as Category[];
    const a = added.find((c) => c.slug === 'temporal-a')!;
    const b = added.find((c) => c.slug === 'temporal-b')!;
    const swapped = (
      await http()
        .put('/api/admin/categories')
        .set(admin)
        .send([...cats, { ...a, slug: 'temporal-b' }, { ...b, slug: 'temporal-a' }])
        .expect(200)
    ).body as Category[];
    expect(swapped.find((c) => c.id === a.id)?.slug).toBe('temporal-b');
    // Restaura las categorías originales.
    await http().put('/api/admin/categories').set(admin).send(cats).expect(200);
    expect((await http().get('/api/categories').expect(200)).body).toHaveLength(cats.length);
  });

  it('objetivos: quitar uno lo quita de sus productos', async () => {
    const goals = (await http().get('/api/goals').expect(200)).body as Goal[];
    const withNew = (
      await http().put('/api/admin/goals').set(admin).send([...goals, { name: 'Temporal', slug: 'temporal', order: 99 }]).expect(200)
    ).body as Goal[];
    expect(withNew).toHaveLength(goals.length + 1);
    const p = await prisma.product.findFirstOrThrow({ where: { slug: 'te-verde' } });
    const g = withNew.find((x) => x.slug === 'temporal')!;
    await prisma.productGoal.create({ data: { productId: p.id, goalId: g.id, position: 5 } });
    await http().put('/api/admin/goals').set(admin).send(goals).expect(200);
    const detail = (await http().get('/api/products/te-verde').expect(200)).body as Product;
    expect(detail.goalSlugs).not.toContain('temporal');
  });

  it('clientes con cuenta y sin cuenta; desactivar cierra sus sesiones', async () => {
    const list = (await http().get('/api/admin/customers').set(vendedor).expect(200)).body as Customer[];
    expect(list.some((c) => c.guest)).toBe(true);
    expect(list.some((c) => !c.guest && c.email === USERS.cliente)).toBe(true);

    await http().post('/api/auth/register').send({ name: 'Cliente Inactivo', email: 'inactivo@ejemplo.test', password: 'clave1234' });
    const target = await prisma.user.findUniqueOrThrow({ where: { email: 'inactivo@ejemplo.test' } });
    await http().patch(`/api/admin/customers/${target.id}`).set(vendedor).send({ active: false }).expect(403);
    await http().patch(`/api/admin/customers/${target.id}`).set(admin).send({ active: false }).expect(204);
    await http().post('/api/auth/login').send({ email: 'inactivo@ejemplo.test', password: 'clave1234' }).expect(403);
    const staff = await prisma.user.findUniqueOrThrow({ where: { email: USERS.vendedor } });
    await http().patch(`/api/admin/customers/${staff.id}`).set(admin).send({ active: false }).expect(404);
  });

  it('contenido: valida la promoción y fecha las páginas legales que cambian', async () => {
    const original = (await http().get('/api/admin/content').set(admin).expect(200)).body as SiteContent;
    const badPromo = { ...original, promo: { ...original.promo!, active: true, endsAt: original.promo!.startsAt } };
    await http().put('/api/admin/content').set(admin).send(badPromo).expect(422);

    const legal = original.legal.map((l) => (l.slug === 'envios' ? { ...l, body: 'Texto nuevo de envíos.' } : l));
    const saved = (await http().put('/api/admin/content').set(admin).send({ ...original, legal }).expect(200)).body as SiteContent;
    const envios = saved.legal.find((l) => l.slug === 'envios')!;
    const terminos = saved.legal.find((l) => l.slug === 'terminos')!;
    expect(envios.updatedAt > original.legal.find((l) => l.slug === 'envios')!.updatedAt).toBe(true);
    expect(terminos.updatedAt).toBe(original.legal.find((l) => l.slug === 'terminos')!.updatedAt);
    expect((await http().get('/api/content/legal/envios').expect(200)).body.body).toBe('Texto nuevo de envíos.');
    await http().put('/api/admin/content').set(admin).send(original).expect(200);
  });

  it('zonas, cupones y configuración: validaciones y restauración', async () => {
    const zones = (await http().get('/api/shipping-zones').expect(200)).body;
    const dup = [...zones, { ...zones[0] }];
    const z = await http().put('/api/admin/shipping-zones').set(admin).send(dup).expect(422);
    expect(z.body.message).toMatch(/mismo destino/);
    await http().put('/api/admin/shipping-zones').set(admin).send(zones).expect(200);

    const coupons = (await http().get('/api/admin/coupons').set(admin).expect(200)).body as Coupon[];
    const bad = await http().put('/api/admin/coupons').set(admin).send([...coupons, { ...coupons[0], code: 'X' }]).expect(422);
    expect(bad.body.message).toMatch(/3 a 20/);
    const usesBefore = coupons.find((c) => c.code === 'BIENVENIDA')!.uses;
    const saved = (
      await http()
        .put('/api/admin/coupons')
        .set(admin)
        .send(coupons.map((c) => ({ ...c, uses: 0 })))
        .expect(200)
    ).body as Coupon[];
    // Los usos los cuenta el servidor: el panel no los reinicia.
    expect(saved.find((c) => c.code === 'BIENVENIDA')!.uses).toBe(usesBefore);

    const settings = (await http().get('/api/settings').expect(200)).body as Settings;
    const w = await http().put('/api/admin/settings').set(admin).send({ ...settings, whatsapp: '3001234567' }).expect(422);
    expect(w.body.message).toMatch(/indicativo 57/);
    await http().put('/api/admin/settings').set(admin).send({ ...settings, reserveHours: 200 }).expect(422);
    await http().put('/api/admin/settings').set(admin).send({ ...settings, hours: 'Lunes a sábado' }).expect(200);
    expect((await http().get('/api/settings').expect(200)).body.hours).toBe('Lunes a sábado');
    await http().put('/api/admin/settings').set(admin).send(settings).expect(200);
  });

  it('usuarios del panel: crear, no duplicar, no cambiarse a sí mismo, desactivar', async () => {
    const created = await http()
      .post('/api/admin/users')
      .set(admin)
      .send({ name: 'Vendedora Nueva', email: 'vendedora@ejemplo.test', role: 'VENDEDOR', password: 'clave1234' })
      .expect(201);
    expect(created.body).toMatchObject({ role: 'VENDEDOR', email: 'vendedora@ejemplo.test' });
    await http()
      .post('/api/admin/users')
      .set(admin)
      .send({ name: 'Otra', email: 'vendedora@ejemplo.test', role: 'VENDEDOR', password: 'clave1234' })
      .expect(409);
    const me = await prisma.user.findUniqueOrThrow({ where: { email: USERS.admin } });
    const self = await http().patch(`/api/admin/users/${me.id}`).set(admin).send({ role: 'VENDEDOR' }).expect(422);
    expect(self.body.message).toMatch(/propio rol/);

    const nueva = await login(app, 'vendedora@ejemplo.test', 'clave1234');
    await http().get('/api/admin/orders').set(nueva).expect(200);
    await http().patch(`/api/admin/users/${created.body.id}`).set(admin).send({ active: false }).expect(204);
    await http().get('/api/admin/orders').set(nueva).expect(401);
    const list = (await http().get('/api/admin/users').set(admin).expect(200)).body as { email: string; active: boolean }[];
    expect(list.find((u) => u.email === 'vendedora@ejemplo.test')?.active).toBe(false);
    expect(list.every((u) => u.email !== USERS.cliente)).toBe(true);
  });
});
