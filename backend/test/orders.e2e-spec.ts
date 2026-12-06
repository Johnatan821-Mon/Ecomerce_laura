import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { PublicOrder } from '../src/domain/types.js';
import { OrdersService } from '../src/orders/orders.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createApp, login, USERS } from './app.js';

const address = {
  fullName: 'Cliente de Prueba',
  phone: '300 555 1234',
  department: 'Antioquia',
  city: 'Medellín',
  address: 'Calle 10 # 20-30',
};
const accept = { acceptTerms: true, acceptData: true };

describe('pedidos de la web (fase 3)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const http = () => request(app.getHttpServer());

  /** Una presentación con stock conocido, aislada de las demás pruebas. */
  async function variantWithStock(stock: number, price = 50000) {
    const v = await prisma.variant.findFirstOrThrow({
      where: { product: { active: true, slug: 'mix-de-frutos-secos' } },
    });
    await prisma.lot.deleteMany({ where: { variantId: v.id } });
    await prisma.lot.create({
      data: { variantId: v.id, code: 'LPRUEBA', expiresAt: new Date(Date.now() + 90 * 86_400_000), quantity: stock },
    });
    return prisma.variant.update({ where: { id: v.id }, data: { stock, price, previousPrice: null } });
  }

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
  });
  afterAll(() => app.close());

  it('registra el pedido, calcula el envío por ciudad y reserva el stock con historial', async () => {
    const v = await variantWithStock(10);
    const res = await http()
      .post('/api/orders')
      .send({ lines: [{ variantId: v.id, quantity: 2, unitPrice: v.price }], address, ...accept })
      .expect(201);
    const o = res.body as PublicOrder;
    expect(o.code).toMatch(/^HD-\d{5}$/);
    expect(o.status).toBe('ENVIADO_WHATSAPP');
    expect(o).toMatchObject({ subtotal: 100000, shipping: 9000, discount: 0, total: 109000, source: 'WEB' });
    expect(o.address.phone).toBe('3005551234');
    expect('internalNote' in o).toBe(false);
    expect(new Date(o.expiresAt).getTime() - new Date(o.createdAt).getTime()).toBe(48 * 3_600_000);

    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(8);
    expect((await prisma.lot.findFirstOrThrow({ where: { variantId: v.id } })).quantity).toBe(8);
    const mov = await prisma.stockMovement.findFirstOrThrow({ where: { variantId: v.id }, orderBy: { at: 'desc' } });
    expect(mov).toMatchObject({ delta: -2, reason: `Reserva pedido ${o.code}` });
  });

  it('envío gratis desde el monto configurado', async () => {
    const v = await variantWithStock(10, 120000);
    const res = await http()
      .post('/api/orders')
      .send({ lines: [{ variantId: v.id, quantity: 2, unitPrice: 120000 }], address, ...accept })
      .expect(201);
    expect(res.body).toMatchObject({ subtotal: 240000, shipping: 0, total: 240000 });
  });

  it('responde 409 PRICE_CHANGED si el precio del carrito ya no es el actual', async () => {
    const v = await variantWithStock(10, 50000);
    const res = await http()
      .post('/api/orders')
      .send({ lines: [{ variantId: v.id, quantity: 1, unitPrice: 45000 }], address, ...accept })
      .expect(409);
    expect(res.body).toMatchObject({ code: 'PRICE_CHANGED', lines: [{ variantId: v.id, price: 50000, stock: 10 }] });
  });

  it('responde 409 OUT_OF_STOCK si no alcanzan las unidades', async () => {
    const v = await variantWithStock(1);
    const res = await http()
      .post('/api/orders')
      .send({ lines: [{ variantId: v.id, quantity: 3, unitPrice: v.price }], address, ...accept })
      .expect(409);
    expect(res.body.code).toBe('OUT_OF_STOCK');
    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(1);
  });

  it('dos pedidos simultáneos por la última unidad: solo uno se registra (sin sobreventa)', async () => {
    const v = await variantWithStock(1);
    const send = () =>
      http()
        .post('/api/orders')
        .send({ lines: [{ variantId: v.id, quantity: 1, unitPrice: v.price }], address, ...accept });
    const results = await Promise.all([send(), send(), send()]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409, 409]);
    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(0);
  });

  it('la misma presentación repetida en dos líneas no supera el stock', async () => {
    const v = await variantWithStock(3);
    const line = { variantId: v.id, quantity: 2, unitPrice: v.price };
    const res = await http().post('/api/orders').send({ lines: [line, line], address, ...accept }).expect(409);
    expect(res.body.code).toBe('OUT_OF_STOCK');
    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(3);
  });

  it('aplica el cupón con las reglas del frontend y cuenta el uso', async () => {
    const v = await variantWithStock(10, 50000);
    const ok = await http().post('/api/coupons/validate').send({ code: 'bienvenida', subtotal: 100000 }).expect(200);
    expect(ok.body).toEqual({ code: 'BIENVENIDA', discount: 10000 });
    const low = await http().post('/api/coupons/validate').send({ code: 'BIENVENIDA', subtotal: 50000 }).expect(422);
    expect(low.body.message).toMatch(/aplica para compras desde/);
    await http().post('/api/coupons/validate').send({ code: 'NOEXISTE', subtotal: 100000 }).expect(422);

    const before = (await prisma.coupon.findUniqueOrThrow({ where: { code: 'BIENVENIDA' } })).uses;
    const res = await http()
      .post('/api/orders')
      .send({ lines: [{ variantId: v.id, quantity: 2, unitPrice: 50000 }], address, couponCode: 'BIENVENIDA', ...accept })
      .expect(201);
    expect(res.body).toMatchObject({ subtotal: 100000, discount: 10000, couponCode: 'BIENVENIDA', total: 99000 });
    expect((await prisma.coupon.findUniqueOrThrow({ where: { code: 'BIENVENIDA' } })).uses).toBe(before + 1);
  });

  it('exige aceptar términos y valida la dirección con los mensajes del formulario', async () => {
    const v = await variantWithStock(10);
    const line = { variantId: v.id, quantity: 1, unitPrice: v.price };
    await http().post('/api/orders').send({ lines: [line], address, acceptTerms: false, acceptData: true }).expect(422);
    const bad = await http()
      .post('/api/orders')
      .send({ lines: [line], address: { ...address, phone: '12345' }, ...accept })
      .expect(422);
    expect(bad.body.message).toBe('Escribe un celular de 10 dígitos que empiece por 3.');
    await http().post('/api/orders').send({ lines: [], address, ...accept }).expect(422);
  });

  it('con sesión, el pedido queda en la cuenta y vacía el carrito guardado', async () => {
    const auth = await login(app, USERS.cliente);
    const user = await prisma.user.findUniqueOrThrow({ where: { email: USERS.cliente } });
    const v = await variantWithStock(10);
    await prisma.cartItem.create({ data: { userId: user.id, variantId: v.id, quantity: 1 } });
    const res = await http()
      .post('/api/orders')
      .set(auth)
      .send({ lines: [{ variantId: v.id, quantity: 1, unitPrice: v.price }], address, ...accept })
      .expect(201);
    expect(res.body.userId).toBe(user.id);
    expect(res.body.history[0].by).toBe('Cliente de prueba');
    expect(await prisma.cartItem.count({ where: { userId: user.id } })).toBe(0);
  });

  it('seguimiento con código y celular; con otro celular, 404', async () => {
    const v = await variantWithStock(10);
    const created = await http()
      .post('/api/orders')
      .send({ lines: [{ variantId: v.id, quantity: 1, unitPrice: v.price }], address, ...accept })
      .expect(201);
    const code = created.body.code as string;
    const ok = await http().post('/api/orders/track').send({ code: code.toLowerCase(), phone: '+57 300 555 1234' }).expect(200);
    expect(ok.body.code).toBe(code);
    const wrong = await http().post('/api/orders/track').send({ code, phone: '3009999999' }).expect(404);
    expect(wrong.body.message).toMatch(/No encontramos un pedido/);
  });

  it('un pedido sin confirmar vence después del plazo y devuelve el stock una sola vez', async () => {
    const v = await variantWithStock(5);
    const created = await http()
      .post('/api/orders')
      .send({ lines: [{ variantId: v.id, quantity: 2, unitPrice: v.price }], address, ...accept })
      .expect(201);
    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(3);
    await prisma.order.update({ where: { code: created.body.code }, data: { expiresAt: new Date(Date.now() - 1000) } });

    const orders = app.get(OrdersService);
    await Promise.all([orders.expire(), orders.expire()]);
    const o = await prisma.order.findUniqueOrThrow({ where: { code: created.body.code }, include: { events: true } });
    expect(o.status).toBe('VENCIDO');
    expect(o.events.filter((e) => e.status === 'VENCIDO')).toHaveLength(1);
    expect((await prisma.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(5);
  });
});
