import {
  IsUUID,
  IsDateString,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'ID of the studio to book',
  })
  @IsUUID()
  studioId!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440001',
    description: 'ID of the selected package',
  })
  @IsUUID()
  packageId!: string;

  @ApiProperty({
    example: '2026-12-01T10:00:00+07:00',
    description: 'Booking start time in ISO 8601 format',
  })
  @IsDateString()
  startTime!: string;
}