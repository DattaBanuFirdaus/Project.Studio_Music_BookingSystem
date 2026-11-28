
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUrl,
  MaxLength,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStudioDto {
  @ApiProperty({
    example: 'Studio A',
    description: 'Name of the music studio',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({
    example: 'A comfortable studio for band rehearsal.',
    description: 'Studio description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/studio-a.jpg',
    description: 'URL of the studio image',
  })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
