import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsTimeZone,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Language } from '@prisma/client';
import { INVITATION_CODE_REGEX } from '@kanopa/types';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  lastName: string;

  @Transform((ctx) => (ctx.value as string).trim().toLowerCase())
  @IsEmail()
  @ApiProperty()
  email: string;

  @IsOptional()
  @IsEnum(Language)
  @ApiProperty({ enum: Language, required: false })
  lang?: Language;

  @IsOptional()
  @IsTimeZone()
  @ApiProperty({ type: String, required: false })
  timezone?: string;

  @IsOptional()
  @IsString()
  @Matches(new RegExp(INVITATION_CODE_REGEX))
  @ApiProperty({ type: String, required: false })
  invitationCode?: string;
}
