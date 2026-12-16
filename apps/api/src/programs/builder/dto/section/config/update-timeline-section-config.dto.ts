import type { Nullable, Translation } from '@kanopa/types';
import { TimelineOrientation } from '@prisma/client';
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateTimelineItemDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    description: 'Identifies an existing item to update; omit for a new one.',
  })
  lineageId?: string;

  // empty on every language is allowed: an item can be created blank and filled in afterwards
  @IsTranslation()
  @ApiProperty({ type: TranslationDto })
  label: Translation;

  @IsTranslation()
  @ApiProperty({ type: TranslationDto })
  title: Translation;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  body?: Nullable<Translation>;

  @IsOptional()
  @IsString()
  @ApiProperty({ nullable: true, required: false })
  assetId?: Nullable<string>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  imageAlt?: Nullable<Translation>;
}

export class UpdateSectionTimelineConfigDto {
  @IsEnum(TimelineOrientation)
  @ApiProperty({ enum: TimelineOrientation })
  orientation: TimelineOrientation;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateTimelineItemDto)
  @ApiProperty({ type: UpdateTimelineItemDto, isArray: true })
  items: UpdateTimelineItemDto[];
}
