import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post, Put } from '@nestjs/common';
import { z } from 'zod';
import type { AuthUser } from '../common/auth.types.js';
import { CurrentUser } from '../common/decorators.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { addressSchema, passwordRule, phoneCO } from '../domain/validation.js';
import { AccountService } from './account.service.js';

const savedAddressSchema = addressSchema.extend({ label: z.string().trim().max(40).optional() });
const profileSchema = z.object({
  name: z.string().trim().min(3, 'Escribe tu nombre y apellido.').max(80),
  phone: phoneCO.optional().or(z.literal('')),
});
const passwordSchema = z.object({ current: z.string().min(1).max(200), next: passwordRule.max(64) });
const cartSchema = z
  .array(z.object({ variantId: z.string().max(64), quantity: z.number().int().min(1).max(99) }))
  .max(100);
const reviewSchema = z.object({
  orderCode: z.string().trim().toUpperCase().max(20),
  productId: z.string().max(64),
  rating: z.number().int().min(1, 'Elige de 1 a 5 estrellas y escribe al menos 10 caracteres.').max(5),
  text: z.string().trim().min(10, 'Elige de 1 a 5 estrellas y escribe al menos 10 caracteres.').max(1000),
});

/** Cuenta del cliente. Todo exige sesión (guard global) y opera solo sobre los datos del propio usuario. */
@Controller('me')
export class AccountController {
  constructor(@Inject(AccountService) private readonly account: AccountService) {}

  @Get('orders')
  orders(@CurrentUser() u: AuthUser) {
    return this.account.orderList(u.id);
  }

  @Get('orders/:code')
  order(@CurrentUser() u: AuthUser, @Param('code') code: string) {
    return this.account.order(u.id, code.toUpperCase());
  }

  @Get('addresses')
  addresses(@CurrentUser() u: AuthUser) {
    return this.account.addresses(u.id);
  }

  @Post('addresses')
  @HttpCode(201)
  addAddress(@CurrentUser() u: AuthUser, @Body(new ZodPipe(savedAddressSchema)) b: z.infer<typeof savedAddressSchema>) {
    return this.account.addAddress(u.id, b, b.label);
  }

  @Put('addresses/:id')
  updateAddress(
    @CurrentUser() u: AuthUser,
    @Param('id') id: string,
    @Body(new ZodPipe(savedAddressSchema)) b: z.infer<typeof savedAddressSchema>,
  ) {
    return this.account.updateAddress(u.id, id, b, b.label);
  }

  @Delete('addresses/:id')
  @HttpCode(204)
  deleteAddress(@CurrentUser() u: AuthUser, @Param('id') id: string) {
    return this.account.deleteAddress(u.id, id);
  }

  @Put()
  profile(@CurrentUser() u: AuthUser, @Body(new ZodPipe(profileSchema)) b: z.infer<typeof profileSchema>) {
    return this.account.updateProfile(u.id, b.name, b.phone || undefined);
  }

  @Put('password')
  @HttpCode(204)
  password(@CurrentUser() u: AuthUser, @Body(new ZodPipe(passwordSchema)) b: z.infer<typeof passwordSchema>) {
    return this.account.changePassword(u.id, b.current, b.next);
  }

  @Get('cart')
  cart(@CurrentUser() u: AuthUser) {
    return this.account.cart(u.id);
  }

  @Put('cart')
  saveCart(@CurrentUser() u: AuthUser, @Body(new ZodPipe(cartSchema)) b: z.infer<typeof cartSchema>) {
    return this.account.saveCart(u.id, b);
  }

  @Get('reviews')
  reviewed(@CurrentUser() u: AuthUser) {
    return this.account.reviewed(u.id);
  }

  @Post('reviews')
  @HttpCode(201)
  async review(@CurrentUser() u: AuthUser, @Body(new ZodPipe(reviewSchema)) b: z.infer<typeof reviewSchema>) {
    await this.account.review(u, b);
  }
}
