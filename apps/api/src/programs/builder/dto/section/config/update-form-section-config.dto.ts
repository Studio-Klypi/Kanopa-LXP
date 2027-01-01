import type { Nullable, Translation } from '@kanopa/types';
import { FormFieldScaleTemplate, FormFieldType } from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsTranslation } from '../../../../../common/validators/is-translation.validator';
import { MinLanguage } from '../../../../../common/validators/min-language.validator';
import { TranslationDto } from '../../../../../common/dto/translation.dto';

export class UpdateFormFieldOptionDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    description: 'Identifies an existing option to update; omit for a new one.',
  })
  lineageId?: string;

  @IsTranslation()
  @MinLanguage()
  @ApiProperty({ type: TranslationDto })
  label: Translation;
}

export class UpdateFormFieldDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    description: 'Identifies an existing field to update; omit for a new one.',
  })
  lineageId?: string;

  @IsEnum(FormFieldType)
  @ApiProperty({ enum: FormFieldType })
  type: FormFieldType;

  @IsTranslation()
  @MinLanguage()
  @ApiProperty({ type: TranslationDto })
  label: Translation;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  help?: Nullable<Translation>;

  @IsBoolean()
  @ApiProperty()
  required: boolean;

  @IsOptional()
  @IsInt()
  @ApiProperty({ nullable: true, required: false })
  scaleMin?: Nullable<number>;

  @IsOptional()
  @IsInt()
  @ApiProperty({ nullable: true, required: false })
  scaleMax?: Nullable<number>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  scaleMinLabel?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  scaleMaxLabel?: Nullable<Translation>;

  @IsOptional()
  @IsEnum(FormFieldScaleTemplate)
  @ApiProperty({ enum: FormFieldScaleTemplate, nullable: true, required: false })
  scaleTemplate?: Nullable<FormFieldScaleTemplate>;

  @IsOptional()
  @IsInt()
  @ApiProperty({ nullable: true, required: false })
  numberMin?: Nullable<number>;

  @IsOptional()
  @IsInt()
  @ApiProperty({ nullable: true, required: false })
  numberMax?: Nullable<number>;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateFormFieldOptionDto)
  @ApiProperty({ type: UpdateFormFieldOptionDto, isArray: true })
  options: UpdateFormFieldOptionDto[];
}

export class UpdateFormPageDto {
  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    description: 'Identifies an existing page to update; omit for a new one.',
  })
  lineageId?: string;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  title?: Nullable<Translation>;

  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  description?: Nullable<Translation>;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateFormFieldDto)
  @ApiProperty({ type: UpdateFormFieldDto, isArray: true })
  fields: UpdateFormFieldDto[];
}

export class UpdateSectionFormConfigDto {
  @IsOptional()
  @IsTranslation()
  @ApiProperty({ type: TranslationDto, nullable: true, required: false })
  intro?: Nullable<Translation>;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  allowEdit?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateFormPageDto)
  @ApiProperty({ type: UpdateFormPageDto, isArray: true, required: false })
  pages?: UpdateFormPageDto[];
}
