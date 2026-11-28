import { Module } from '@nestjs/common';

import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';
import { BookingsScheduler } from './bookings.scheduler.js';

@Module({
  controllers: [
    BookingsController,
  ],
  providers: [
    BookingsService,
    BookingsScheduler,
  ],
})
export class BookingsModule {}