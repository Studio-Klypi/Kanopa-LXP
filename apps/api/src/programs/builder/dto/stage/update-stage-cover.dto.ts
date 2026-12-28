import type { Nullable } from '@kanopa/types';
import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStageCoverDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  coverId?: Nullable<string>;
}
