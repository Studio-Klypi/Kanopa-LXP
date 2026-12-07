import { Language } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateLangDto {
  @IsEnum(Language)
  @ApiProperty({ enum: Language })
  lang: Language;
}
