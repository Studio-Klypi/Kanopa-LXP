import type { Nullable, Translation } from '@kanopa/types';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateSectionImageConfigDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  assetId: string;

  @IsOptional()
  @IsTranslation()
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
