import { OrganizationType } from '@prisma/client';
import { ALIAS_REGEX } from '@kanopa/types';
import {
  IsBoolean,
  IsEnum,
  IsHexColor,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotForbiddenAlias } from '../../common/validators/is-not-forbidden-alias.validator';

export class CreateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  planId: string;

  @IsString()
  @Matches(new RegExp(ALIAS_REGEX))
  @IsNotForbiddenAlias()
  @ApiProperty()
  alias: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  name: string;

  @IsOptional()
  @IsHexColor()
  @ApiProperty({ type: String, required: false })
  accentColor?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  legalName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  registrationNumber?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  activityDeclarationNumber?: string;

  @IsString()
  @Matches(new RegExp(/^[A-Z]{2}$/))
  @ApiProperty()
  country: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty()
  qualiopiCertified?: boolean;

  @IsEnum(OrganizationType)
  @ApiProperty({ enum: OrganizationType })
  type: OrganizationType;
}
