import { Global, Module } from '@nestjs/common';
import { StoreConfigService } from './store-config.js';
import { StoreController } from './store.controller.js';

@Global()
@Module({ controllers: [StoreController], providers: [StoreConfigService], exports: [StoreConfigService] })
export class StoreModule {}
