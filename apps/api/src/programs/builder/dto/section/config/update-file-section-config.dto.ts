import type { Nullable, Translation } from '@kanopa/types';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateSectionFileConfigDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  assetId?: Nullable<string>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  assetIdByLang?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  label?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  description?: Nullable<Translation>;

  @IsBoolean()
  @ApiProperty()
  allowDownload: boolean;
}
