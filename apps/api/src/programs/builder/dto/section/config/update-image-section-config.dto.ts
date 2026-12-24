import type { Nullable, Translation } from '@kanopa/types';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { MinLanguage } from '../../../../../common/validators/min-language.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateSectionImageConfigDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  assetId?: Nullable<string>;

  @ValidateIf((o: UpdateSectionImageConfigDto) => !!o.assetId && !o.decorative)
  @IsTranslation()
  @MinLanguage(1, {
    message: 'Alternative text is required when the image is not decorative',
  })
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  alt?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  caption?: Nullable<Translation>;

  @IsBoolean()
  @ApiProperty()
  decorative: boolean;
}
