import { AssetPurpose } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUploadDto {
  @IsEnum(AssetPurpose)
  @ApiProperty({ enum: AssetPurpose })
  purpose: AssetPurpose;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @ApiProperty()
  fileName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  mimeType: string;

  @IsInt()
  @IsPositive()
  @ApiProperty()
  size: number;
}
