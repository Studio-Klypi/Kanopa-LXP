import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MoveContentDto {
  @IsInt()
  @Min(0)
  @ApiProperty({ type: Number })
  toIndex: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  toStageId?: string;
}
