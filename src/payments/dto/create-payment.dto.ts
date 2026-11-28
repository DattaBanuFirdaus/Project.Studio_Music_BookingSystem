import { IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { PaymentMethod } from '../../generated/prisma/client.js';

export class CreatePaymentDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'ID of the billing to pay',
  })
  @IsUUID()
  billingId!: string;

  @ApiProperty({
    enum: PaymentMethod,
    example: PaymentMethod.BANK_TRANSFER,
    description: 'Selected payment method',
  })
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;
}