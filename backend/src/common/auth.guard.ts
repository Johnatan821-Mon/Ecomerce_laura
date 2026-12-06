import {
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Role } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser, MaybeAuthedRequest } from './auth.types.js';
import { IS_PUBLIC, ROLES } from './decorators.js';

const SESSION_ENDED = 'Tu sesión terminó. Ingresa de nuevo.';

/**
 * Guard global: valida el access token y carga al usuario desde la base en cada petición, así una cuenta
 * desactivada o un cambio de rol se aplican de inmediato. En rutas públicas el token es opcional.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    const req = ctx.switchToHttp().getRequest<MaybeAuthedRequest>();
    const user = await this.userFrom(req.headers.authorization);
    if (user) req.user = user;
    if (isPublic) return true;
    if (!user) throw new UnauthorizedException(SESSION_ENDED);
    return true;
  }

  private async userFrom(header: string | undefined): Promise<AuthUser | null> {
    if (!header?.startsWith('Bearer ')) return null;
    let sub: string;
    try {
      sub = (await this.jwt.verifyAsync<{ sub: string }>(header.slice(7))).sub;
    } catch {
      return null;
    }
    const u = await this.prisma.user.findUnique({ where: { id: sub } });
    if (!u || !u.active) return null;
    return { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role };
  }
}

/** Guard global: aplica @Roles. El ADMIN accede a todo. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES, [ctx.getHandler(), ctx.getClass()]);
    if (!required?.length) return true;
    const { user } = ctx.switchToHttp().getRequest<MaybeAuthedRequest>();
    if (!user) throw new UnauthorizedException(SESSION_ENDED);
    if (user.role === 'ADMIN' || required.includes(user.role)) return true;
    throw new ForbiddenException('Tu rol no tiene permiso para esta acción.');
  }
}
