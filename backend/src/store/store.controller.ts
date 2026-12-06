import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
import { apiError } from '../common/errors.js';
import { Public } from '../common/decorators.js';
import type { Review, ShippingZone, SiteContent } from '../domain/types.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StoreConfigService } from './store-config.js';

export const toZone = (z: { id: string; department: string; city: string | null; price: number; days: string }): ShippingZone => ({
  id: z.id,
  department: z.department,
  city: z.city ?? undefined,
  price: z.price,
  days: z.days,
});

/** La promoción solo se publica si está activa y dentro de sus fechas: se oculta sola al vencer. */
export function publicContent(c: SiteContent, now = new Date()): SiteContent {
  const p = c.promo;
  const live = p && p.active && new Date(p.startsAt) <= now && new Date(p.endsAt) > now;
  return { ...c, promo: live ? p : null };
}

@Public()
@Controller()
export class StoreController {
  constructor(
    @Inject(StoreConfigService) private readonly config: StoreConfigService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  @Get('settings')
  settings() {
    return this.config.settings();
  }

  @Get('content')
  async content() {
    return publicContent(await this.config.content());
  }

  @Get('content/legal/:slug')
  async legal(@Param('slug') slug: string) {
    const page = (await this.config.content()).legal.find((l) => l.slug === slug);
    if (!page) throw apiError(404, 'No encontramos esa página.');
    return page;
  }

  @Get('shipping-zones')
  async zones(): Promise<ShippingZone[]> {
    const rows = await this.prisma.shippingZone.findMany({ orderBy: [{ department: 'asc' }, { city: 'asc' }] });
    return rows.map(toZone);
  }

  /** Reseñas de clientes con pedido entregado (`?limit=6&producto=<id>`). */
  @Get('reviews')
  async reviews(@Query('limit') limit?: string, @Query('producto') productId?: string): Promise<Review[]> {
    const take = Math.min(50, Math.max(1, Number(limit) || 6));
    const rows = await this.prisma.review.findMany({
      where: productId && /^[0-9a-f-]{36}$/i.test(productId) ? { productId } : {},
      orderBy: { createdAt: 'desc' },
      take,
    });
    return rows.map((r) => ({
      id: r.id,
      productId: r.productId,
      productName: r.productName,
      orderCode: r.orderCode,
      name: r.name,
      city: r.city,
      rating: r.rating,
      text: r.text,
      createdAt: r.createdAt.toISOString(),
    }));
  }
}
