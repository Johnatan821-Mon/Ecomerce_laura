import { Inject, Injectable } from '@nestjs/common';
import type { Settings, SiteContent } from '../domain/types.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export const CONFIG_KEYS = { settings: 'settings', content: 'content' } as const;

type Client = Pick<PrismaService, 'storeConfig'>;

/** Configuración y contenido de la tienda: un documento JSON cada uno, que el panel reemplaza completo. */
@Injectable()
export class StoreConfigService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  settings(db: Client = this.prisma): Promise<Settings> {
    return this.read<Settings>(CONFIG_KEYS.settings, db);
  }

  content(db: Client = this.prisma): Promise<SiteContent> {
    return this.read<SiteContent>(CONFIG_KEYS.content, db);
  }

  async save<T>(key: (typeof CONFIG_KEYS)[keyof typeof CONFIG_KEYS], value: T): Promise<T> {
    const json = value as Prisma.InputJsonValue;
    await this.prisma.storeConfig.upsert({ where: { key }, create: { key, value: json }, update: { value: json } });
    return value;
  }

  private async read<T>(key: string, db: Client): Promise<T> {
    const row = await db.storeConfig.findUniqueOrThrow({ where: { key } });
    return row.value as T;
  }
}
