import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestResetTokenDto {
  @IsEmail()
  @ApiProperty()
  email: string;
}
