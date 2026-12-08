import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator';
import { PASSWORD_REGEX } from '@kanopa/types';
import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordDto {
  @IsString()
  @Matches(new RegExp(PASSWORD_REGEX))
  @ApiProperty()
  current: string;

  @IsString()
  @Matches(new RegExp(PASSWORD_REGEX))
  @ApiProperty()
  new: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ type: Boolean, required: false })
  logout?: boolean;
}
