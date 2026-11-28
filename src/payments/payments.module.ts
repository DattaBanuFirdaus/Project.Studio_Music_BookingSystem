import { Module } from '@nestjs/common';

import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';

import { StorageModule } from '../storage/storage.module.js';

@Module({
  imports: [
    StorageModule,
  ],
  controllers: [
    PaymentsController,
  ],
  providers: [
    PaymentsService,
  ],
})
export class PaymentsModule {}