import type { Translation } from '@kanopa/types';
import { IsBoolean, IsOptional } from 'class-validator';
import { IsTranslation } from '../../../../common/validators/is-translation.validator';
import { MinLanguage } from '../../../../common/validators/min-language.validator';
import { ApiProperty } from '@nestjs/swagger';
import { TranslationDto } from '../../../../common/dto/translation.dto';

export class UpdateContentDto {
  @IsTranslation()
  @MinLanguage()
  @ApiProperty({ type: TranslationDto })
  title: Translation;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  required?: boolean;
}
