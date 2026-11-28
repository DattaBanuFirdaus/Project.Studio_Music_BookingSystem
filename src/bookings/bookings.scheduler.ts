import {
  Injectable,
  Logger,
} from '@nestjs/common';

import {
  Cron,
  CronExpression,
} from '@nestjs/schedule';

import { BookingsService } from './bookings.service.js';

@Injectable()
export class BookingsScheduler {
  private readonly logger = new Logger(
    BookingsScheduler.name,
  );

  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleExpiredBookings() {
    try {
      const count =
        await this.bookingsService.expirePendingBookings();

      if (count > 0) {
        this.logger.log(
          `${count} booking(s) have been expired`,
        );
      }
    } catch (error) {
      this.logger.error(
        'Failed to expire pending bookings',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}