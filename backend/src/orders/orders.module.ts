import { Module } from '@nestjs/common';
import { InventoryService } from '../inventory/inventory.service.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, InventoryService],
  exports: [OrdersService, InventoryService],
})
export class OrdersModule {}
