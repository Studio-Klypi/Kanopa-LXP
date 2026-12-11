import { Theme } from '@prisma/client';
import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateThemeDto {
  @IsEnum(Theme)
  @ApiProperty({ enum: Theme })
  theme: Theme;
}
