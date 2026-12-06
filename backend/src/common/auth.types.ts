import type { Request } from 'express';
import type { Role } from '../generated/prisma/enums.js';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
}

/** `user` existe siempre en rutas con sesión; en rutas públicas solo si llegó un token válido. */
export type AuthedRequest = Request & { user: AuthUser };
export type MaybeAuthedRequest = Request & { user?: AuthUser };
