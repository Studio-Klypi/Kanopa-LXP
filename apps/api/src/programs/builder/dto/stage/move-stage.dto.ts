import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MoveStageDto {
  @IsInt()
  @Min(0)
  @ApiProperty({ type: Number })
  toIndex: number;
}
