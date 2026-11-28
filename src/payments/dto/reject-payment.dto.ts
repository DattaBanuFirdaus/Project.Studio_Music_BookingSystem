import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class RejectPaymentDto {
  @ApiProperty({
    example: 'The uploaded payment proof is unclear',
    description: 'Reason why the payment is rejected',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  rejectionNote!: string;
}