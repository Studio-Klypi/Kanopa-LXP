import type { Nullable, Translation } from '@kanopa/types';
import { LinkDisplay, LinkTarget } from '@prisma/client';
import { IsEnum, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateSectionLinkConfigDto {
  @IsOptional()
  @IsUrl()
  @ApiProperty({ required: false })
  url?: string;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  urlByLang?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  label?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  description?: Nullable<Translation>;

  @IsOptional()
  @IsEnum(LinkDisplay)
  @ApiProperty({ enum: LinkDisplay })
  display?: LinkDisplay;

  @IsOptional()
  @IsEnum(LinkTarget)
  @ApiProperty({ enum: LinkTarget })
  target?: LinkTarget;
}
