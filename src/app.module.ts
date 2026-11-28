
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { StudiosModule } from './studios/studios.module.js';
import { PackagesModule } from './packages/packages.module.js';
import { FacilitiesModule } from './facilities/facilities.module.js';
import { StorageModule } from './storage/storage.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { BillingsModule } from './billings/billings.module.js';
import { PaymentsModule } from './payments/payments.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    UsersModule,
    AuthModule,
    StudiosModule,
    PackagesModule,
    FacilitiesModule,
    StorageModule,
    BookingsModule,
    BillingsModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
