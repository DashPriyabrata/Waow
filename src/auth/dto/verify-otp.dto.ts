import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  Length,
  MinLength,
  MaxLength,
} from 'class-validator';

export class VerifyOtpDto {
  @ApiProperty({
    example: '123456',
    minLength: 6,
    maxLength: 6,
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  @Length(6, 6)
  otp_code: string;
}

export class RegisterDto extends VerifyOtpDto {
  @ApiProperty({
    example: 'John Doe',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  @MinLength(2)
  @MaxLength(100)
  name: string;
}
