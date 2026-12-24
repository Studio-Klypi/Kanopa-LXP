import { Language, OrganizationType } from '@prisma/client';
import { ALIAS_REGEX, type Nullable } from '@kanopa/types';
import {
  IsBoolean,
  IsEnum,
  IsHexColor,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsTimeZone,
  Length,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrganizationDto {
  @IsEnum(OrganizationType)
  @ApiProperty({ enum: OrganizationType })
  type: OrganizationType;

  @IsString()
  @Matches(new RegExp(ALIAS_REGEX))
  @ApiProperty()
  alias: string;

  @IsString()
  @ApiProperty()
  name: string;

  @IsHexColor()
  @ApiProperty()
  accentColor: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  logoAssetId?: Nullable<string>;

  @IsEnum(Language)
  @ApiProperty({ enum: Language })
  defaultLanguage: Language;

  @IsTimeZone()
  @ApiProperty()
  timezone: string;

  @IsString()
  @Length(2)
  @ApiProperty()
  country: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: false, nullable: true })
  legalName?: Nullable<string>;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: false, nullable: true })
  registrationNumber?: Nullable<string>;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ type: String, required: false, nullable: true })
  activityDeclarationNumber?: Nullable<string>;

  @IsBoolean()
  @ApiProperty()
  qualiopiCertified: boolean;
}
