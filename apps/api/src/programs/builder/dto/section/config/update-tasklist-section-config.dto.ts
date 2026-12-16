import type { Nullable, Translation } from '@kanopa/types';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { MinLanguage } from '../../../../../common/validators/min-language.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateTaskItemDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    description: 'Identifies an existing item to update; omit for a new one.',
  })
  lineageId?: string;

  @IsTranslation()
  @MinLanguage()
  @ApiProperty({ type: TranslationDto })
  label: Translation;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  description?: Nullable<Translation>;

  @IsBoolean()
  @ApiProperty()
  required: boolean;
}

export class UpdateSectionTaskListConfigDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateTaskItemDto)
  @ApiProperty({ type: UpdateTaskItemDto, isArray: true })
  items: UpdateTaskItemDto[];
}
