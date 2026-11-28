import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ParseUUIDPipe,
  BadRequestException,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import {
  FileInterceptor,
} from '@nestjs/platform-express';

import { memoryStorage } from 'multer';

import { PaymentsService } from './payments.service.js';

import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { RejectPaymentDto } from './dto/reject-payment.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
  ) {}

  // Customer mengirim pembayaran.
  @Post()
  @Roles('CUSTOMER')
  @ApiOperation({
    summary: 'Submit payment proof (Customer only)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        billingId: {
          type: 'string',
          example: '550e8400-e29b-41d4-a716-446655440000',
        },
        method: {
          type: 'string',
          enum: [
            'BANK_TRANSFER',
            'E_WALLET',
            'CASH',
          ],
          example: 'BANK_TRANSFER',
        },
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['billingId', 'method', 'file'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter: (_req, file, callback) => {
        const allowedTypes = [
          'image/jpeg',
          'image/png',
          'image/webp',
          'application/pdf',
        ];

        if (!allowedTypes.includes(file.mimetype)) {
          return callback(
            new BadRequestException(
              'Only JPG, PNG, WEBP, and PDF files are allowed',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  create(
    @Req() req: any,
    @Body() dto: CreatePaymentDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.paymentsService.create(
      req.user.userId,
      dto,
      file,
    );
  }

  // Customer melihat pembayaran miliknya.
  @Get('my')
  @Roles('CUSTOMER')
  @ApiOperation({
    summary: 'Get my payments (Customer only)',
  })
  findMyPayments(@Req() req: any) {
    return this.paymentsService.findMyPayments(
      req.user.userId,
    );
  }

  // Admin melihat semua pembayaran.
  @Get()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Get all payments (Admin only)',
  })
  findAll() {
    return this.paymentsService.findAll();
  }

  // Admin menerima pembayaran.
  @Post(':id/verify')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Verify payment (Admin only)',
  })
  verify(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.paymentsService.verify(id);
  }

  // Admin menolak pembayaran.
  @Post(':id/reject')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Reject payment (Admin only)',
  })
  reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectPaymentDto,
  ) {
    return this.paymentsService.reject(id, dto);
  }
}