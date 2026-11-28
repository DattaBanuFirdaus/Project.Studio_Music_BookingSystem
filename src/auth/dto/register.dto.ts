
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    example: 'Banu',
    description: 'Full name of the customer',
  })
  @IsString()
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    example: 'banu@example.com',
    description: 'Customer email address',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'password123',
    minLength: 8,
    maxLength: 72,
    description: 'Password must be at least 8 characters',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}
