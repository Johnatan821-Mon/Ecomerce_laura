import { SetMetadata, createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Role } from '../generated/prisma/enums.js';
import type { AuthedRequest, MaybeAuthedRequest } from './auth.types.js';

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';

/** Endpoint sin sesión obligatoria. Si llega un token válido, igual se carga el usuario (`OptionalUser`). */
export const Public = () => SetMetadata(IS_PUBLIC, true);
/** Roles que pueden usar el endpoint. El ADMIN siempre puede. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES, roles);
/** Personal de la tienda: pedidos, inventario y clientes. */
export const Staff = () => Roles('ADMIN', 'VENDEDOR');
/** Precios, catálogo, configuración y usuarios del panel (plan §4.7). */
export const AdminOnly = () => Roles('ADMIN');

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<AuthedRequest>().user,
);

export const OptionalUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<MaybeAuthedRequest>().user,
);
