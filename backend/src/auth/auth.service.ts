import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { apiError } from '../common/errors.js';
import { ENV, type Env } from '../config/env.js';
import type { User } from '../domain/types.js';
import type { User as UserRow } from '../generated/prisma/client.js';
import { MailService } from '../mail/mail.service.js';
import { passwordResetEmail } from '../mail/templates.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PasswordService } from './password.service.js';
import { randomToken, sha256 } from './tokens.js';

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;
const RESET_MINUTES = 60;
const INVALID_LOGIN = 'Correo o contraseña incorrectos.';
const SESSION_EXPIRED = 'Tu sesión terminó. Ingresa de nuevo.';

export interface ClientInfo {
  ip: string | null;
  userAgent: string | null;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  refreshMaxAgeMs: number;
  user: User;
}

export const toUser = (u: Pick<UserRow, 'id' | 'name' | 'email' | 'phone' | 'role'>): User => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone ?? undefined,
  role: u.role,
});

/** Sesión del hotel Camino Verde: access token corto en memoria + refresh token rotativo en cookie httpOnly. */
@Injectable()
export class AuthService {
  private readonly log = new Logger('Auth');

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(PasswordService) private readonly passwords: PasswordService,
    @Inject(ENV) private readonly env: Env,
    @Inject(MailService) private readonly mail: MailService,
  ) {}

  async login(email: string, password: string, client: ClientInfo): Promise<Session> {
    const user = await this.prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user) {
      await this.passwords.verifyDummy(password);
      throw new UnauthorizedException(INVALID_LOGIN);
    }
    // Bloqueo temporal tras varios intentos fallidos: misma respuesta, sin revelar que la cuenta existe.
    if (user.lockedUntil && user.lockedUntil > new Date()) throw new UnauthorizedException(INVALID_LOGIN);

    if (!(await this.passwords.verify(user.passwordHash, password))) {
      const failed = user.failedLoginCount + 1;
      await this.prisma.user.update({
        where: { id: user.id },
        data:
          failed >= MAX_FAILED_LOGINS
            ? { failedLoginCount: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
            : { failedLoginCount: failed },
      });
      throw new UnauthorizedException(INVALID_LOGIN);
    }
    // Solo con la contraseña correcta se dice que la cuenta está desactivada (igual que el backend simulado).
    if (!user.active) throw apiError(403, 'Esta cuenta está desactivada. Escríbenos por WhatsApp.');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
    });
    return this.issueSession(user, randomUUID(), client);
  }

  /** Registro público: siempre rol CLIENTE. */
  async register(input: { name: string; email: string; phone?: string; password: string }, client: ClientInfo) {
    const email = input.email.trim().toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } }))
      throw apiError(409, 'Ya hay una cuenta con ese correo. Ingresa o recupera tu contraseña.');
    const user = await this.prisma.user.create({
      data: {
        email,
        name: input.name.trim(),
        phone: input.phone || null,
        role: 'CLIENTE',
        passwordHash: await this.passwords.hash(input.password),
      },
    });
    return this.issueSession(user, randomUUID(), client);
  }

  /** Rota el refresh token. Si se reutiliza uno ya rotado, se revoca toda la familia (posible robo). */
  async refresh(rawToken: string | undefined, client: ClientInfo): Promise<Session> {
    if (!rawToken) throw new UnauthorizedException(SESSION_EXPIRED);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(rawToken) },
      include: { user: true },
    });
    if (!stored) throw new UnauthorizedException(SESSION_EXPIRED);
    if (stored.revokedAt) {
      await this.revokeFamily(stored.familyId);
      throw new UnauthorizedException(SESSION_EXPIRED);
    }
    if (stored.expiresAt < new Date() || !stored.user.active) throw new UnauthorizedException(SESSION_EXPIRED);

    await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    return this.issueSession(stored.user, stored.familyId, client);
  }

  async logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash: sha256(rawToken) } });
    if (stored) await this.revokeFamily(stored.familyId);
  }

  /**
   * Nunca revela si el correo existe. El correo sale por la cola (`MailService`), así la respuesta no espera
   * al SMTP ni delata con su demora si la cuenta existe. En modo demo el enlace también queda en el registro.
   */
  async forgotPassword(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user || !user.active) return;
    const token = randomToken();
    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000) },
    });
    // El enlace lleva el token en el fragmento (#): así no queda en los registros de Nginx ni en el Referer.
    const link = `${this.env.PUBLIC_WEB_URL}/restablecer#token=${token}`;
    const mail = passwordResetEmail(user.name, link, RESET_MINUTES);
    await this.mail.enqueue(user.email, mail.subject, mail.html);
    if (this.env.DEMO_MODE) this.log.log(`Recuperación de contraseña (demo) para ${user.email}: ${link}`);
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const stored = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash: sha256(token) } });
    if (!stored || stored.usedAt || stored.expiresAt < new Date())
      throw apiError(422, 'El enlace no es válido o ya venció. Solicita uno nuevo.');
    const passwordHash = await this.passwords.hash(password);
    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({ where: { id: stored.id }, data: { usedAt: new Date() } }),
      this.prisma.user.update({
        where: { id: stored.userId },
        data: { passwordHash, failedLoginCount: 0, lockedUntil: null },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
  }

  private revokeFamily(familyId: string) {
    return this.prisma.refreshToken.updateMany({ where: { familyId, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  private async issueSession(user: UserRow, familyId: string, client: ClientInfo): Promise<Session> {
    const refreshToken = randomToken();
    const refreshMaxAgeMs = this.env.REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000;
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        familyId,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + refreshMaxAgeMs),
        userAgent: client.userAgent?.slice(0, 300) ?? null,
        ip: client.ip,
      },
    });
    const accessToken = await this.jwt.signAsync({ sub: user.id });
    return { accessToken, refreshToken, refreshMaxAgeMs, user: toUser(user) };
  }
}
