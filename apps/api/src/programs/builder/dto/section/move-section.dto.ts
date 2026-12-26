import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MoveSectionDto {
  @IsInt()
  @Min(0)
  @ApiProperty({ type: Number })
  toIndex: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  toContentId?: string;
}
