import { Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import type { AuthUser } from '../common/auth.types.js';
import { apiError } from '../common/errors.js';
import { OptionalUser, Public } from '../common/decorators.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { checkCoupon } from '../domain/pricing.js';
import { addressSchema, trackSchema } from '../domain/validation.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toCoupon } from './order-view.js';
import { OrdersService } from './orders.service.js';

const orderSchema = z.object({
  lines: z
    .array(
      z.object({
        variantId: z.string().max(64),
        quantity: z.number().int().min(1, 'Revisa las cantidades del carrito.').max(99),
        unitPrice: z.number().int().nonnegative(),
      }),
    )
    .min(1, 'El carrito está vacío.')
    .max(50),
  address: addressSchema,
  couponCode: z.string().trim().max(20).optional().or(z.literal('')),
  acceptTerms: z.boolean(),
  acceptData: z.boolean(),
});

const couponSchema = z.object({ code: z.string().trim().min(1).max(20), subtotal: z.number().int().nonnegative() });

@Public()
@Controller()
export class OrdersController {
  constructor(
    @Inject(OrdersService) private readonly orders: OrdersService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  /** Pedido de la web. Con sesión queda en la cuenta del cliente; sin sesión, se sigue con código + celular. */
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('orders')
  @HttpCode(201)
  create(@Body(new ZodPipe(orderSchema)) body: z.infer<typeof orderSchema>, @OptionalUser() user?: AuthUser) {
    if (!body.acceptTerms || !body.acceptData) throw apiError(422, 'Acepta los términos y el tratamiento de datos.');
    return this.orders.create(
      { lines: body.lines, address: body.address, couponCode: body.couponCode || undefined },
      user,
    );
  }

  /** El código y el celular van en el cuerpo, no en la URL (no quedan en registros ni historial). */
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('orders/track')
  @HttpCode(200)
  track(@Body(new ZodPipe(trackSchema)) body: z.infer<typeof trackSchema>) {
    return this.orders.track(body.code, body.phone);
  }

  @Post('coupons/validate')
  @HttpCode(200)
  async validateCoupon(@Body(new ZodPipe(couponSchema)) body: z.infer<typeof couponSchema>) {
    const coupon = await this.prisma.coupon.findUnique({ where: { code: body.code.toUpperCase() } });
    const check = checkCoupon(coupon ? toCoupon(coupon) : undefined, body.subtotal);
    if (!check.ok) throw apiError(422, check.reason);
    return { code: coupon!.code, discount: check.discount };
  }
}
