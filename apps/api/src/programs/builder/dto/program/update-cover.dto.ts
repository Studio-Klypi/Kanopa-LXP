import type { Nullable } from '@kanopa/types';
import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProgramCoverDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, nullable: true, required: false })
  coverId?: Nullable<string>;
}
