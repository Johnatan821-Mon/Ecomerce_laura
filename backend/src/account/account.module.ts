import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { AccountController } from './account.controller.js';
import { AccountService } from './account.service.js';

@Module({ imports: [OrdersModule], controllers: [AccountController], providers: [AccountService] })
export class AccountModule {}
