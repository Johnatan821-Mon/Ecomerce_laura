import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { CartLine, PublicOrder, SavedAddress } from '../src/domain/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createApp, login, USERS } from './app.js';

const address = {
  label: 'Casa',
  fullName: 'Cliente de prueba',
  phone: '3001234567',
  department: 'Antioquia',
  city: 'Envigado',
  address: 'Carrera 43 # 30-20',
  email: '',
  notes: '',
};

describe('cuenta del cliente (fase 4)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let auth: { Authorization: string };
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
    // Un cliente propio: otras pruebas cambian la contraseña o el perfil del cliente de ejemplo.
    const res = await http()
      .post('/api/auth/register')
      .send({ name: 'Cliente Cuenta', email: 'cuenta@ejemplo.test', password: 'clave1234' })
      .expect(201);
    auth = { Authorization: `Bearer ${res.body.accessToken as string}` };
  });
  afterAll(() => app.close());

  it('todo /me exige sesión', async () => {
    const res = await http().get('/api/me/orders').expect(401);
    expect(res.body.message).toBe('Tu sesión terminó. Ingresa de nuevo.');
  });

  it('lista los pedidos propios, sin nota interna, y no deja ver los de otros', async () => {
    const demo = await login(app, USERS.cliente);
    const mine = (await http().get('/api/me/orders').set(demo).expect(200)).body as PublicOrder[];
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.every((o) => !('internalNote' in o))).toBe(true);
    const dates = mine.map((o) => o.createdAt);
    expect(dates).toEqual([...dates].sort().reverse());
    await http().get(`/api/me/orders/${mine[0].code}`).set(demo).expect(200);
    // Otro cliente no ve ese pedido.
    await http().get(`/api/me/orders/${mine[0].code}`).set(auth).expect(404);
  });

  it('crea, edita y borra direcciones guardadas', async () => {
    const created = (await http().post('/api/me/addresses').set(auth).send(address).expect(201)).body as SavedAddress;
    expect(created).toMatchObject({ label: 'Casa', city: 'Envigado' });
    expect('email' in created).toBe(false);
    const updated = await http()
      .put(`/api/me/addresses/${created.id}`)
      .set(auth)
      .send({ ...address, label: '', city: 'Itagüí' })
      .expect(200);
    expect(updated.body).toMatchObject({ id: created.id, label: 'Casa', city: 'Itagüí' });
    expect((await http().get('/api/me/addresses').set(auth).expect(200)).body).toHaveLength(1);

    const bad = await http().post('/api/me/addresses').set(auth).send({ ...address, address: 'x' }).expect(422);
    expect(bad.body.message).toMatch(/dirección completa/);

    await http().delete(`/api/me/addresses/${created.id}`).set(auth).expect(204);
    expect((await http().get('/api/me/addresses').set(auth).expect(200)).body).toHaveLength(0);
    await http().put(`/api/me/addresses/${created.id}`).set(auth).send(address).expect(404);
  });

  it('actualiza el perfil y cambia la contraseña verificando la actual', async () => {
    const me = await http().put('/api/me').set(auth).send({ name: 'Cliente Renombrado', phone: '310 222 3344' }).expect(200);
    expect(me.body).toMatchObject({ name: 'Cliente Renombrado', phone: '3102223344', role: 'CLIENTE' });

    const wrong = await http().put('/api/me/password').set(auth).send({ current: 'mala1234', next: 'nueva1234' }).expect(422);
    expect(wrong.body.message).toBe('La contraseña actual no coincide.');
    await http().put('/api/me/password').set(auth).send({ current: 'clave1234', next: 'nueva1234' }).expect(204);
    await http().post('/api/auth/login').send({ email: 'cuenta@ejemplo.test', password: 'nueva1234' }).expect(200);
  });

  it('guarda el carrito y lo devuelve con precio y stock actuales', async () => {
    const v = await prisma.variant.findFirstOrThrow({ where: { stock: { gt: 3 }, product: { active: true } } });
    const sold = await prisma.variant.findFirstOrThrow({ where: { stock: 0 } });
    await http().put('/api/me/cart').set(auth).send([{ variantId: v.id, quantity: 100 }]).expect(422);

    const ok = (
      await http()
        .put('/api/me/cart')
        .set(auth)
        .send([
          { variantId: v.id, quantity: Math.min(99, v.stock + 5) },
          { variantId: sold.id, quantity: 1 },
          { variantId: 'no-existe', quantity: 1 },
        ])
        .expect(200)
    ).body as CartLine[];
    // Lo agotado y lo inexistente no aparece; la cantidad se limita al stock.
    expect(ok).toHaveLength(1);
    expect(ok[0]).toMatchObject({ variantId: v.id, unitPrice: v.price, maxQuantity: v.stock, quantity: v.stock });
    expect((await http().get('/api/me/cart').set(auth).expect(200)).body).toHaveLength(1);
  });

  it('reseñas: solo de pedidos entregados, una por producto y pedido', async () => {
    const demo = await login(app, USERS.cliente);
    const orders = (await http().get('/api/me/orders').set(demo).expect(200)).body as PublicOrder[];
    const delivered = orders.find((o) => o.status === 'ENTREGADO');
    const pending = orders.find((o) => o.status !== 'ENTREGADO');
    expect(delivered).toBeDefined();
    const productId = delivered!.lines[0].productId;

    if (pending) {
      await http()
        .post('/api/me/reviews')
        .set(demo)
        .send({ orderCode: pending.code, productId: pending.lines[0].productId, rating: 5, text: 'Muy buen producto, llegó rápido.' })
        .expect(422);
    }
    const short = await http()
      .post('/api/me/reviews')
      .set(demo)
      .send({ orderCode: delivered!.code, productId, rating: 5, text: 'corto' })
      .expect(422);
    expect(short.body.message).toMatch(/al menos 10 caracteres/);

    await http()
      .post('/api/me/reviews')
      .set(demo)
      .send({ orderCode: delivered!.code, productId, rating: 4, text: 'Muy buen producto, llegó rápido.' })
      .expect(201);
    await http()
      .post('/api/me/reviews')
      .set(demo)
      .send({ orderCode: delivered!.code, productId, rating: 4, text: 'Otra vez la misma reseña.' })
      .expect(409);

    const reviewed = await http().get('/api/me/reviews').set(demo).expect(200);
    expect(reviewed.body).toContainEqual({ orderCode: delivered!.code, productId });
    const pub = await http().get(`/api/reviews?producto=${productId}`).expect(200);
    expect(pub.body[0]).toMatchObject({ name: 'Cliente', rating: 4 });
    // Otro cliente no puede reseñar pedidos ajenos.
    await http()
      .post('/api/me/reviews')
      .set(auth)
      .send({ orderCode: delivered!.code, productId, rating: 5, text: 'Intento ajeno de reseña.' })
      .expect(422);
  });
});
