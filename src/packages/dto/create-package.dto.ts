
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsUUID,
  Min,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreatePackageDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'ID of the studio that owns this package',
  })
  @IsUUID()
  studioId!: string;

  @ApiProperty({
    example: 'Premium Package',
    description: 'Name of the package',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    example: 120,
    description: 'Package duration in minutes',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  duration!: number;

  @ApiProperty({
    example: 90000,
    description: 'Package price in Indonesian Rupiah',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  price!: number;
}
