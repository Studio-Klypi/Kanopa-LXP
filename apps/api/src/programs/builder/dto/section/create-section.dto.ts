import { SectionType } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSectionDto {
  @IsEnum(SectionType)
  @ApiProperty({ enum: SectionType })
  type: SectionType;
}
