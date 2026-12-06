import { Body, Controller, Get, HttpCode, Inject, Param, Patch, Post, Put, Query } from '@nestjs/common';
import type { z } from 'zod';
import type { AuthUser } from '../common/auth.types.js';
import { AdminOnly, CurrentUser, Staff } from '../common/decorators.js';
import { ZodPipe } from '../common/zod.pipe.js';
import type { Settings, SiteContent } from '../domain/types.js';
import { AdminCatalogService } from './admin-catalog.service.js';
import { AdminOrdersService } from './admin-orders.service.js';
import { AdminStoreService } from './admin-store.service.js';
import {
  activeSchema,
  adjustSchema,
  categoriesSchema,
  contentSchema,
  couponsSchema,
  createUserSchema,
  goalsSchema,
  manualOrderSchema,
  orderPatchSchema,
  productSchema,
  settingsSchema,
  updateUserSchema,
  zonesSchema,
} from './admin.schemas.js';

/**
 * Panel. ADMIN y VENDEDOR operan pedidos, inventario y clientes (`@Staff`); precios, catálogo, configuración
 * y usuarios son solo de ADMIN (`@AdminOnly`), como pide el plan §4.7.
 */
@Staff()
@Controller('admin')
export class AdminController {
  constructor(
    @Inject(AdminOrdersService) private readonly orders: AdminOrdersService,
    @Inject(AdminCatalogService) private readonly catalog: AdminCatalogService,
    @Inject(AdminStoreService) private readonly store: AdminStoreService,
  ) {}

  @Get('dashboard')
  dashboard() {
    return this.orders.dashboard();
  }

  /* ---------- Pedidos ---------- */

  @Get('orders')
  orderList(@Query() q: { estado?: string; q?: string; desde?: string; hasta?: string }) {
    return this.orders.list(q);
  }

  @Get('orders/:code')
  order(@Param('code') code: string) {
    return this.orders.detail(code.toUpperCase());
  }

  @Patch('orders/:code')
  updateOrder(
    @Param('code') code: string,
    @Body(new ZodPipe(orderPatchSchema)) b: z.infer<typeof orderPatchSchema>,
    @CurrentUser() u: AuthUser,
  ) {
    return this.orders.update(code.toUpperCase(), b, u);
  }

  @Post('orders')
  @HttpCode(201)
  manualOrder(@Body(new ZodPipe(manualOrderSchema)) b: z.infer<typeof manualOrderSchema>, @CurrentUser() u: AuthUser) {
    return this.orders.createManual(b, u);
  }

  /* ---------- Productos (el vendedor los ve, solo el admin los edita) ---------- */

  @Get('products')
  products() {
    return this.catalog.products();
  }

  @AdminOnly()
  @Post('products')
  @HttpCode(201)
  createProduct(@Body(new ZodPipe(productSchema)) b: z.infer<typeof productSchema>) {
    return this.catalog.createProduct(b);
  }

  @AdminOnly()
  @Put('products/:id')
  updateProduct(@Param('id') id: string, @Body(new ZodPipe(productSchema)) b: z.infer<typeof productSchema>) {
    return this.catalog.updateProduct(id, b);
  }

  /* ---------- Inventario ---------- */

  @Get('inventory')
  inventory() {
    return this.catalog.inventory();
  }

  @Get('inventory/movements')
  movements() {
    return this.catalog.movements();
  }

  @Post('inventory/adjust')
  @HttpCode(200)
  adjust(@Body(new ZodPipe(adjustSchema)) b: z.infer<typeof adjustSchema>, @CurrentUser() u: AuthUser) {
    return this.catalog.adjust(b, u);
  }

  /* ---------- Categorías y objetivos ---------- */

  @AdminOnly()
  @Put('categories')
  categories(@Body(new ZodPipe(categoriesSchema)) b: z.infer<typeof categoriesSchema>) {
    return this.catalog.saveCategories(b);
  }

  @AdminOnly()
  @Put('goals')
  goals(@Body(new ZodPipe(goalsSchema)) b: z.infer<typeof goalsSchema>) {
    return this.catalog.saveGoals(b);
  }

  /* ---------- Clientes ---------- */

  @Get('customers')
  customers() {
    return this.store.customers();
  }

  @AdminOnly()
  @Patch('customers/:id')
  @HttpCode(204)
  customerActive(@Param('id') id: string, @Body(new ZodPipe(activeSchema)) b: z.infer<typeof activeSchema>) {
    return this.store.setCustomerActive(id, b.active);
  }

  /* ---------- Contenido, envíos, cupones y configuración ---------- */

  @Get('content')
  content() {
    return this.store.content();
  }

  @AdminOnly()
  @Put('content')
  saveContent(@Body(new ZodPipe(contentSchema)) b: z.infer<typeof contentSchema>) {
    return this.store.saveContent(b as SiteContent);
  }

  @AdminOnly()
  @Put('shipping-zones')
  zones(@Body(new ZodPipe(zonesSchema)) b: z.infer<typeof zonesSchema>) {
    return this.store.saveZones(b);
  }

  @AdminOnly()
  @Get('coupons')
  coupons() {
    return this.store.coupons();
  }

  @AdminOnly()
  @Put('coupons')
  saveCoupons(@Body(new ZodPipe(couponsSchema)) b: z.infer<typeof couponsSchema>) {
    return this.store.saveCoupons(b);
  }

  @AdminOnly()
  @Put('settings')
  settings(@Body(new ZodPipe(settingsSchema)) b: z.infer<typeof settingsSchema>) {
    return this.store.saveSettings(b as Settings);
  }

  /* ---------- Usuarios del panel ---------- */

  @AdminOnly()
  @Get('users')
  users() {
    return this.store.users();
  }

  @AdminOnly()
  @Post('users')
  @HttpCode(201)
  createUser(@Body(new ZodPipe(createUserSchema)) b: z.infer<typeof createUserSchema>) {
    return this.store.createUser(b);
  }

  @AdminOnly()
  @Patch('users/:id')
  @HttpCode(204)
  updateUser(
    @Param('id') id: string,
    @Body(new ZodPipe(updateUserSchema)) b: z.infer<typeof updateUserSchema>,
    @CurrentUser() u: AuthUser,
  ) {
    return this.store.updateUser(id, b, u);
  }
}
