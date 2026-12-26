import { UnlockConditionType } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConditionDto {
  @IsEnum(UnlockConditionType)
  @ApiProperty({ enum: UnlockConditionType })
  type: UnlockConditionType;

  @ValidateIf((o: CreateConditionDto) => o.type === UnlockConditionType.relativeDays)
  @IsInt()
  @Min(0)
  @ApiProperty({ type: Number, required: false })
  days?: number;

  @ValidateIf((o: CreateConditionDto) => o.type === UnlockConditionType.completion)
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  requiredContentId?: string;

  @ValidateIf((o: CreateConditionDto) => o.type === UnlockConditionType.completion)
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false })
  requiredStageId?: string;
}
