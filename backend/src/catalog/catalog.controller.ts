import { Body, Controller, Get, HttpCode, Inject, Param, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { Public } from '../common/decorators.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { CatalogService } from './catalog.service.js';

const lookupSchema = z.object({ ids: z.array(z.string().max(64)).max(200) });

@Public()
@Controller()
export class CatalogController {
  constructor(@Inject(CatalogService) private readonly catalog: CatalogService) {}

  /** `?cat=&objetivo=&marca=a,b&min=&max=&stock=1&orden=&q=&pagina=&limite=` (los del frontend). */
  @Get('products')
  list(@Query() query: Record<string, string | undefined>) {
    return this.catalog.list(query);
  }

  @Get('products/:slug')
  detail(@Param('slug') slug: string) {
    return this.catalog.detail(slug);
  }

  /** Revalida precio y stock de los productos de un carrito o de un pedido anterior ("volver a pedir"). */
  @Post('products/lookup')
  @HttpCode(200)
  lookup(@Body(new ZodPipe(lookupSchema)) body: z.infer<typeof lookupSchema>) {
    return this.catalog.lookup(body.ids);
  }

  @Get('categories')
  categories() {
    return this.catalog.categories();
  }

  @Get('goals')
  goals() {
    return this.catalog.goals();
  }
}
