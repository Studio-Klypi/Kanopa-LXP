import { ProgramStatus } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ProgramFilters {
  @IsOptional()
  @IsEnum(ProgramStatus)
  @ApiProperty({ enum: ProgramStatus, required: false })
  status?: ProgramStatus;
}
