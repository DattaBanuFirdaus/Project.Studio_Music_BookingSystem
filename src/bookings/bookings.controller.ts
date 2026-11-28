
import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { BookingsService } from './bookings.service.js';

import { CreateBookingDto } from './dto/create-booking.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  // Customer: membuat booking
  @Post()
  @Roles('CUSTOMER')
  @ApiOperation({
    summary: 'Create booking (Customer only)',
  })
  create(
    @Req() req: any,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(
      req.user.userId,
      dto,
    );
  }

  // Customer: melihat booking miliknya
  @Get('my')
  @Roles('CUSTOMER')
  @ApiOperation({
    summary: 'Get my bookings (Customer only)',
  })
  findMyBookings(
    @Req() req: any,
  ) {
    return this.bookingsService.findMyBookings(
      req.user.userId,
    );
  }

  // Admin: melihat seluruh booking
  @Get()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Get all bookings (Admin only)',
  })
  findAll() {
    return this.bookingsService.findAll();
  }
}
