
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    example: 'banu@example.com',
    description: 'Registered user email',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'password123',
    minLength: 8,
    maxLength: 72,
    description: 'User password',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}
