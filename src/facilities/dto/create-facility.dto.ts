
import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateFacilityDto {
  @ApiProperty({
    example: 'Air Conditioner',
    description: 'Name of the facility',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;
}
