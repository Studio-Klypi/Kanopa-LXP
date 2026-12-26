import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateConditionDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiProperty({ type: Number, required: false })
  days?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  requiredContentId?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  requiredStageId?: string;
}
