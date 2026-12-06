import { HttpException } from '@nestjs/common';

/** Error de negocio con el formato que espera el frontend: `{ message, code? }` y el status del contrato. */
export const apiError = (status: number, message: string, code?: string) =>
  new HttpException(code ? { message, code } : { message }, status);
