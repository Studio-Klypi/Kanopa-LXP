import type { Nullable, Translation } from '@kanopa/types';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../common/validators/is-translation.validator';
import { TranslationDto } from '../../../../common/dto/translation.dto';

export class UpdateSectionDto {
  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  title?: Nullable<Translation>;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  displayTitle?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  required?: boolean;
}
