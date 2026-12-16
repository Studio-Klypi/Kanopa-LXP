import type { Nullable, Translation } from '@kanopa/types';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { MinLanguage } from '../../../../../common/validators/min-language.validator';
import { AtLeastOneOf } from '../../../../../common/validators/at-least-one-of.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateCarouselSlideDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    description: 'Identifies an existing slide to update; omit for a new one.',
  })
  lineageId?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ nullable: true, required: false })
  assetId?: Nullable<string>;

  @ValidateIf((o: UpdateCarouselSlideDto) => !!o.assetId && !o.decorative)
  @IsTranslation()
  @MinLanguage(1, {
    message: 'Alternative text is required when the image is not decorative',
  })
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  alt?: Nullable<Translation>;

  @IsBoolean()
  @AtLeastOneOf(['assetId', 'title', 'body'], {
    message: 'A slide must have at least an image, a title or a body',
  })
  @ApiProperty()
  decorative: boolean;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  title?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  body?: Nullable<Translation>;
}

export class UpdateSectionCarouselConfigDto {
  @IsBoolean()
  @ApiProperty()
  loop: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateCarouselSlideDto)
  @ApiProperty({ type: UpdateCarouselSlideDto, isArray: true })
  slides: UpdateCarouselSlideDto[];
}
