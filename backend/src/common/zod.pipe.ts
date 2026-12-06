import { Injectable, UnprocessableEntityException, type PipeTransform } from '@nestjs/common';
import type { z } from 'zod';

/**
 * Valida con zod. Responde 422 (igual que el contrato del sitio) con un mensaje legible —el del primer
 * problema— que el frontend muestra tal cual, y la lista completa en `issues`.
 */
@Injectable()
export class ZodPipe<T> implements PipeTransform {
  constructor(private readonly schema: z.ZodType<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value ?? {});
    if (!result.success) {
      const issues = result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
      const first = issues[0];
      const readable = first && !first.message.startsWith('Invalid') ? first.message : 'Revisa los datos enviados.';
      throw new UnprocessableEntityException({ message: readable, issues });
    }
    return result.data;
  }
}
