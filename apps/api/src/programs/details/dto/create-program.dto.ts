import { IsTranslation } from '../../../common/validators/is-translation.validator';
import { MinLanguage } from '../../../common/validators/min-language.validator';
import { ApiProperty } from '@nestjs/swagger';
import { TranslationDto } from '../../../common/dto/translation.dto';
import type { Translation } from '@kanopa/types';

export class CreateProgramDto {
  @IsTranslation()
  @MinLanguage()
  @ApiProperty({ type: TranslationDto })
  title: Translation;

  @IsTranslation()
  @MinLanguage()
  @ApiProperty({ type: TranslationDto })
  description: Translation;
}
