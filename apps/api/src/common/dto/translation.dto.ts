import { Language } from '@prisma/client';
import type { Nullable } from '@kanopa/types';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TranslationDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: false, nullable: true })
  [Language.fr]?: Nullable<string>;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: false, nullable: true })
  [Language.en]?: Nullable<string>;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: false, nullable: true })
  [Language.de]?: Nullable<string>;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: false, nullable: true })
  [Language.es]?: Nullable<string>;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: false, nullable: true })
  [Language.ja]?: Nullable<string>;
}
