import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { sha256 } from '../src/auth/tokens.js';
import { MailService } from '../src/mail/mail.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createApp, DEMO_PASSWORD, USERS } from './app.js';

const refreshCookie = (res: request.Response) =>
  ([] as string[]).concat(res.headers['set-cookie'] ?? []).find((c) => c.startsWith('hd_refresh='))!;

describe('autenticación (fase 2)', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createApp();
  });
  afterAll(() => app.close());

  it('ingresa y devuelve la forma AuthSession; el refresh solo viaja en cookie httpOnly', async () => {
    const res = await http().post('/api/auth/login').send({ email: USERS.cliente, password: DEMO_PASSWORD }).expect(200);
    expect(Object.keys(res.body).sort()).toEqual(['accessToken', 'user']);
    expect(res.body.user).toMatchObject({ email: USERS.cliente, role: 'CLIENTE', phone: '3001234567' });
    const cookie = refreshCookie(res);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/Path=\/api\/auth/);
    expect(cookie).toMatch(/SameSite=Strict/i);
  });

  it('rechaza la contraseña equivocada con el mensaje del contrato', async () => {
    const res = await http().post('/api/auth/login').send({ email: USERS.cliente, password: 'mala1234' }).expect(401);
    expect(res.body.message).toBe('Correo o contraseña incorrectos.');
    await http().post('/api/auth/login').send({ email: 'nadie@x.test', password: 'mala1234' }).expect(401);
  });

  it('registra clientes, normaliza el correo y no permite duplicados', async () => {
    const res = await http()
      .post('/api/auth/register')
      .send({ name: 'Cliente Nuevo', email: 'Nuevo@Ejemplo.TEST', phone: '+57 300 111 2233', password: 'clave1234' })
      .expect(201);
    expect(res.body.user).toMatchObject({ email: 'nuevo@ejemplo.test', role: 'CLIENTE', phone: '3001112233' });
    const dup = await http()
      .post('/api/auth/register')
      .send({ name: 'Otra', email: 'nuevo@ejemplo.test', password: 'clave1234' })
      .expect(409);
    expect(dup.body.message).toMatch(/Ya hay una cuenta/);
  });

  it('valida el registro con los mensajes del formulario', async () => {
    const res = await http()
      .post('/api/auth/register')
      .send({ name: 'Ab', email: 'x@y.test', password: 'clave1234' })
      .expect(422);
    expect(res.body.message).toBe('Escribe tu nombre y apellido.');
    const weak = await http()
      .post('/api/auth/register')
      .send({ name: 'Nombre Apellido', email: 'z@y.test', password: 'solotexto' })
      .expect(422);
    expect(weak.body.message).toBe('Incluye al menos un número.');
  });

  it('rota el refresh token y revoca la familia si se reutiliza uno viejo', async () => {
    const login = await http().post('/api/auth/login').send({ email: USERS.admin, password: DEMO_PASSWORD }).expect(200);
    const first = refreshCookie(login).split(';')[0];
    const rotated = await http().post('/api/auth/refresh').set('Cookie', first).expect(200);
    expect(rotated.body.user.role).toBe('ADMIN');
    const second = refreshCookie(rotated).split(';')[0];
    expect(second).not.toBe(first);

    // Reutilizar el primero (posible robo) invalida también el segundo.
    await http().post('/api/auth/refresh').set('Cookie', first).expect(401);
    await http().post('/api/auth/refresh').set('Cookie', second).expect(401);
  });

  it('refresh sin cookie responde 401 (visitante sin sesión)', async () => {
    await http().post('/api/auth/refresh').expect(401);
  });

  it('logout revoca la sesión', async () => {
    const login = await http().post('/api/auth/login').send({ email: USERS.vendedor, password: DEMO_PASSWORD }).expect(200);
    const cookie = refreshCookie(login).split(';')[0];
    await http().post('/api/auth/logout').set('Cookie', cookie).expect(204);
    await http().post('/api/auth/refresh').set('Cookie', cookie).expect(401);
  });

  it('refresh desde un origen no permitido se rechaza', async () => {
    await http().post('/api/auth/refresh').set('Origin', 'https://otro-sitio.example').expect(403);
  });

  it('cuenta desactivada: 403 solo con la contraseña correcta, y su token deja de servir', async () => {
    const prisma = app.get(PrismaService);
    await http().post('/api/auth/register').send({ name: 'Para Desactivar', email: 'off@ejemplo.test', password: 'clave1234' });
    const ok = await http().post('/api/auth/login').send({ email: 'off@ejemplo.test', password: 'clave1234' }).expect(200);
    await prisma.user.update({ where: { email: 'off@ejemplo.test' }, data: { active: false } });
    const res = await http().post('/api/auth/login').send({ email: 'off@ejemplo.test', password: 'clave1234' }).expect(403);
    expect(res.body.message).toMatch(/desactivada/);
    // La sesión abierta antes de desactivar ya no se puede renovar.
    await http().post('/api/auth/refresh').set('Cookie', refreshCookie(ok).split(';')[0]).expect(401);
  });

  it('bloquea temporalmente tras 5 intentos fallidos', async () => {
    await http().post('/api/auth/register').send({ name: 'Intentos Fallidos', email: 'lock@ejemplo.test', password: 'clave1234' });
    for (let i = 0; i < 5; i++)
      await http().post('/api/auth/login').send({ email: 'lock@ejemplo.test', password: 'mala1234' }).expect(401);
    await http().post('/api/auth/login').send({ email: 'lock@ejemplo.test', password: 'clave1234' }).expect(401);
  });

  it('recuperar contraseña siempre responde 204 y el token sirve una sola vez', async () => {
    await http().post('/api/auth/forgot-password').send({ email: 'nadie@x.test' }).expect(204);
    await http().post('/api/auth/forgot-password').send({ email: USERS.cliente }).expect(204);
    await http().post('/api/auth/reset-password').send({ token: 'token-invalido-123', password: 'nueva1234' }).expect(422);
  });

  it('recuperar deja en la cola un correo con el enlace a /restablecer; sin SMTP queda registrado', async () => {
    const email = 'correo@ejemplo.test';
    await http().post('/api/auth/register').send({ name: 'Ana <b>Prueba</b>', email, password: 'clave1234' }).expect(201);
    await http().post('/api/auth/forgot-password').send({ email }).expect(204);
    const prisma = app.get(PrismaService);
    const mail = await prisma.emailOutbox.findFirstOrThrow({ where: { toEmail: email } });
    expect(mail.status).toBe('PENDING');
    const link = /href="(http:\/\/localhost:5173\/restablecer#token=[\w-]+)"/.exec(mail.bodyHtml)?.[1];
    expect(link).toBeDefined();
    // El nombre llega escapado: nadie puede meter HTML en el correo desde el registro.
    expect(mail.bodyHtml).toContain('Ana &lt;b&gt;Prueba&lt;/b&gt;');
    // El token del enlace es el que guarda la base y sirve para restablecer.
    const token = link!.split('#token=')[1];
    await http().post('/api/auth/reset-password').send({ token, password: 'nueva1234' }).expect(204);

    await app.get(MailService).processQueue();
    expect((await prisma.emailOutbox.findUniqueOrThrow({ where: { id: mail.id } })).status).toBe('SKIPPED');
  });

  it('restablecer cambia la contraseña, cierra las sesiones y no deja reusar el enlace', async () => {
    const email = 'olvido@ejemplo.test';
    const reg = await http().post('/api/auth/register').send({ name: 'Persona Olvidadiza', email, password: 'vieja1234' }).expect(201);
    const user = await app.get(PrismaService).user.findUniqueOrThrow({ where: { email } });
    // El correo todavía no existe: el token se crea como lo hace forgotPassword.
    const token = 'token-de-prueba-restablecer-0001';
    await app.get(PrismaService).passwordResetToken.create({
      data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + 60_000) },
    });
    await http().post('/api/auth/reset-password').send({ token, password: 'nueva1234' }).expect(204);
    await http().post('/api/auth/login').send({ email, password: 'vieja1234' }).expect(401);
    await http().post('/api/auth/login').send({ email, password: 'nueva1234' }).expect(200);
    await http().post('/api/auth/refresh').set('Cookie', refreshCookie(reg).split(';')[0]).expect(401);
    await http().post('/api/auth/reset-password').send({ token, password: 'otra12345' }).expect(422);
  });
});
