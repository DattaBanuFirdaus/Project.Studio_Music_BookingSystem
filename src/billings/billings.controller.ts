import {
  Controller,
  Get,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { BillingsService } from './billings.service.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Billings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('billings')
export class BillingsController {
  constructor(
    private readonly billingsService: BillingsService,
  ) {}

  @Get('my')
  @Roles('CUSTOMER')
  @ApiOperation({
    summary: 'Get my billings (Customer only)',
  })
  findMyBillings(@Req() req: any) {
    return this.billingsService.findMyBillings(
      req.user.userId,
    );
  }

  @Get()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Get all billings (Admin only)',
  })
  findAll() {
    return this.billingsService.findAll();
  }

  @Get(':id')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Get billing detail (Admin only)',
  })
  findOne(@Param('id') id: string) {
    return this.billingsService.findOne(id);
  }
}