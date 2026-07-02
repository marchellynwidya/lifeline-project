import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'rangga@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Rangga Pratama' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'password123', minLength: 8 })
  @IsString()
  @MinLength(8)
  password!: string;
}
