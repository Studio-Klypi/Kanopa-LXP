import type { Nullable, Translation } from '@kanopa/types';
import { VideoProvider } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateSectionVideoConfigDto {
  @IsEnum(VideoProvider)
  @ApiProperty({ enum: VideoProvider })
  provider: VideoProvider;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  externalId: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ nullable: true, required: false })
  externalHash?: Nullable<string>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  externalIdByLang?: Nullable<Translation>;

  @IsOptional()
  @IsInt()
  @ApiProperty({ nullable: true, required: false })
  startSeconds?: Nullable<number>;

  @IsOptional()
  @IsInt()
  @ApiProperty({ nullable: true, required: false })
  endSeconds?: Nullable<number>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  transcript?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  title?: Nullable<Translation>;
}
