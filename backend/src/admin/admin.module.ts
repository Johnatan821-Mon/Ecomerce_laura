import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { AdminCatalogService } from './admin-catalog.service.js';
import { AdminOrdersService } from './admin-orders.service.js';
import { AdminStoreService } from './admin-store.service.js';
import { AdminController } from './admin.controller.js';

@Module({
  imports: [OrdersModule],
  controllers: [AdminController],
  providers: [AdminOrdersService, AdminCatalogService, AdminStoreService],
})
export class AdminModule {}
