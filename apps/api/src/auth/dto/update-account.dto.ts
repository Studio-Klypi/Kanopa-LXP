import type { Nullable } from '@kanopa/types';
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

class UpdateAccountPreferences {
  @IsBoolean()
  @ApiProperty()
  showEmail: boolean;

  @IsBoolean()
  @ApiProperty()
  showPhone: boolean;

  @IsBoolean()
  @ApiProperty()
  showLinkedin: boolean;
}

export class UpdateAccountDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  lastName: string;

  @IsEmail()
  @ApiProperty()
  email: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  phone?: Nullable<string>;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  linkedin?: Nullable<string>;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  avatarAssetId?: Nullable<string>;

  @Type(() => UpdateAccountPreferences)
  @ValidateNested()
  @ApiProperty({ type: UpdateAccountPreferences })
  preferences: UpdateAccountPreferences;
}
