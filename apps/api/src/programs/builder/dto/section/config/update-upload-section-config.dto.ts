import type { Translation } from '@kanopa/types';
import { FileCategory } from '@prisma/client';
import { IsArray, IsEnum, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { MinLanguage } from '../../../../../common/validators/min-language.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateSectionUploadConfigDto {
  @IsTranslation()
  @MinLanguage()
  @ApiProperty({ type: TranslationDto })
  instructions: Translation;

  @IsArray()
  @IsEnum(FileCategory, { each: true })
  @ApiProperty({ enum: FileCategory, isArray: true })
  acceptedTypes: FileCategory[];

  @IsInt()
  @Min(1)
  @ApiProperty()
  maxFiles: number;

  @IsInt()
  @Min(1)
  @ApiProperty()
  maxSizeMb: number;
}
