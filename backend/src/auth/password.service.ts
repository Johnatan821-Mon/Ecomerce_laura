import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';

/** Parámetros de argon2id recomendados por OWASP (los mismos del backend del hotel). */
const OPTIONS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

@Injectable()
export class PasswordService {
  /** Hash de relleno para igualar tiempos cuando el usuario no existe. */
  private dummyHash: Promise<string> | null = null;

  hash(password: string): Promise<string> {
    return argon2.hash(password, OPTIONS);
  }

  async verify(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  async verifyDummy(password: string): Promise<void> {
    this.dummyHash ??= this.hash('relleno-para-igualar-tiempos');
    await this.verify(await this.dummyHash, password);
  }
}
