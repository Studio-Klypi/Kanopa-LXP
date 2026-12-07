import { IsTimeZone } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTimezoneDto {
  @IsTimeZone()
  @ApiProperty()
  timezone: string;
}
