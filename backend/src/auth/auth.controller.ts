import { Body, Controller, ForbiddenException, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { readCookie } from '../common/cookies.js';
import { Public } from '../common/decorators.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { ENV, type Env } from '../config/env.js';
import { forgotSchema, loginSchema, passwordRule, phoneCO } from '../domain/validation.js';
import { AuthService, type ClientInfo, type Session } from './auth.service.js';

const REFRESH_COOKIE = 'hd_refresh';
/** La cookie solo viaja a /api/auth (refresh y logout), no en cada petición. */
const COOKIE_PATH = '/api/auth';
const LOGIN_LIMIT = Number(process.env.LOGIN_RATE_LIMIT_PER_MIN ?? 10);

const registerSchema = z.object({
  name: z.string().trim().min(3, 'Escribe tu nombre y apellido.').max(80),
  email: z.string().trim().email('Escribe un correo válido.').max(120),
  phone: phoneCO.optional().or(z.literal('')),
  password: passwordRule.max(64, 'La contraseña puede tener hasta 64 caracteres.'),
});
const resetSchema = z.object({ token: z.string().min(10).max(200), password: passwordRule.max(64) });

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Throttle({ default: { limit: LOGIN_LIMIT, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  async login(
    @Body(new ZodPipe(loginSchema)) body: z.infer<typeof loginSchema>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.respond(res, await this.auth.login(body.email, body.password, this.client(req)));
  }

  @Throttle({ default: { limit: LOGIN_LIMIT, ttl: 60_000 } })
  @Post('register')
  @HttpCode(201)
  async register(
    @Body(new ZodPipe(registerSchema)) body: z.infer<typeof registerSchema>,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.auth.register({ ...body, phone: body.phone || undefined }, this.client(req));
    return this.respond(res, session);
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    this.assertOrigin(req);
    const session = await this.auth.refresh(readCookie(req.headers.cookie, REFRESH_COOKIE), this.client(req));
    return this.respond(res, session);
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    this.assertOrigin(req);
    await this.auth.logout(readCookie(req.headers.cookie, REFRESH_COOKIE));
    res.clearCookie(REFRESH_COOKIE, this.cookieOptions(0));
  }

  /** Siempre 204: la respuesta no revela si el correo tiene cuenta. */
  @Throttle({ default: { limit: LOGIN_LIMIT, ttl: 60_000 } })
  @Post('forgot-password')
  @HttpCode(204)
  async forgot(@Body(new ZodPipe(forgotSchema)) body: z.infer<typeof forgotSchema>) {
    await this.auth.forgotPassword(body.email);
  }

  @Throttle({ default: { limit: LOGIN_LIMIT, ttl: 60_000 } })
  @Post('reset-password')
  @HttpCode(204)
  async reset(@Body(new ZodPipe(resetSchema)) body: z.infer<typeof resetSchema>) {
    await this.auth.resetPassword(body.token, body.password);
  }

  /** Forma `AuthSession` del frontend: `{ accessToken, user }`. El refresh token va solo en la cookie. */
  private respond(res: Response, session: Session) {
    res.cookie(REFRESH_COOKIE, session.refreshToken, this.cookieOptions(session.refreshMaxAgeMs));
    return { accessToken: session.accessToken, user: session.user };
  }

  private cookieOptions(maxAge: number) {
    return { httpOnly: true, secure: this.env.COOKIE_SECURE, sameSite: 'strict' as const, path: COOKIE_PATH, maxAge };
  }

  /** Defensa extra contra CSRF: si el navegador envía Origin, debe ser uno permitido. */
  private assertOrigin(req: Request) {
    const origin = req.headers.origin;
    if (origin && !this.env.CORS_ORIGINS.includes(origin)) throw new ForbiddenException();
  }

  private client(req: Request): ClientInfo {
    return { ip: req.ip ?? null, userAgent: req.headers['user-agent'] ?? null };
  }
}
