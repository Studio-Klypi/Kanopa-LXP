import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Language, Theme } from '@prisma/client';
import { PASSWORD_REGEX } from '@kanopa/types';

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

  @IsString()
  @Matches(new RegExp(PASSWORD_REGEX))
  @ApiProperty()
  password: string;

  @IsOptional()
  @IsEnum(Language)
  @ApiProperty({ enum: Language, required: false })
  lang?: Language;

  @IsOptional()
  @IsEnum(Theme)
  @ApiProperty({ enum: Theme, required: false })
  theme?: Theme;
}
