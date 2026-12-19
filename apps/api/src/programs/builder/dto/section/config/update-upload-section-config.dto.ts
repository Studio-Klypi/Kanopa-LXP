import type { Nullable, Translation } from '@kanopa/types';
import { FileCategory } from '@prisma/client';
import { IsArray, IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateSectionUploadConfigDto {
  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  instructions?: Nullable<Translation>;

  @IsOptional()
  @IsArray()
  @IsEnum(FileCategory, { each: true })
  @ApiProperty({ enum: FileCategory, isArray: true, required: false })
  acceptedTypes?: FileCategory[];

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  @ApiProperty({ minimum: 1, maximum: 20, required: false })
  maxFiles?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @ApiProperty({ minimum: 1, maximum: 100, required: false })
  maxSizeMb?: number;
}
