import type { Nullable, Translation } from '@kanopa/types';
import { QuizQuestionType } from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateQuizQuestionOptionDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    description: 'Identifies an existing option to update; omit for a new one.',
  })
  lineageId?: string;

  @IsTranslation()
  @ApiProperty({ type: TranslationDto })
  label: Translation;

  @IsBoolean()
  @ApiProperty()
  isCorrect: boolean;
}

export class UpdateQuizQuestionDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    description:
      'Identifies an existing question to update; omit for a new one.',
  })
  lineageId?: string;

  @IsEnum(QuizQuestionType)
  @ApiProperty({ enum: QuizQuestionType })
  type: QuizQuestionType;

  @IsTranslation()
  @ApiProperty({ type: TranslationDto })
  prompt: Translation;

  @IsBoolean()
  @ApiProperty()
  required: boolean;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  explanation?: Nullable<Translation>;

  @IsOptional()
  @IsString()
  @ApiProperty({ nullable: true, required: false })
  assetId?: Nullable<string>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  imageAlt?: Nullable<Translation>;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateQuizQuestionOptionDto)
  @ApiProperty({
    type: UpdateQuizQuestionOptionDto,
    isArray: true,
    required: false,
  })
  options?: UpdateQuizQuestionOptionDto[];
}

export class UpdateSectionQuizConfigDto {
  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  intro?: Nullable<Translation>;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ type: Boolean, required: false })
  shuffleQuestions?: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ type: Boolean, required: false })
  shuffleOptions?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateQuizQuestionDto)
  @ApiProperty({ type: UpdateQuizQuestionDto, isArray: true, required: false })
  questions?: UpdateQuizQuestionDto[];
}
