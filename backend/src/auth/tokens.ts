import { createHash, randomBytes } from 'node:crypto';

export const randomToken = (bytes = 32): string => randomBytes(bytes).toString('base64url');
/** En la base solo se guarda el hash: un volcado de la base no sirve para iniciar sesión. */
export const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');
