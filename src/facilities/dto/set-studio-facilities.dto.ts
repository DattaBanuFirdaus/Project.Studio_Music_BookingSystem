
import {
  IsArray,
  IsUUID,
  ArrayUnique,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class SetStudioFacilitiesDto {
  @ApiProperty({
    example: [
      '550e8400-e29b-41d4-a716-446655440000',
      '550e8400-e29b-41d4-a716-446655440001',
    ],
    description: 'List of facility IDs assigned to the studio',
    type: [String],
  })
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  facilityIds!: string[];
}
