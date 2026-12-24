import type { Nullable } from '@kanopa/types';
import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrganizationLogoDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  logoAssetId?: Nullable<string>;
}
