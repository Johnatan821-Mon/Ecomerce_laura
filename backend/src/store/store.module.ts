import { Global, Module } from '@nestjs/common';
import { StoreConfigService } from './store-config.js';

@Global()
@Module({ providers: [StoreConfigService], exports: [StoreConfigService] })
export class StoreModule {}
