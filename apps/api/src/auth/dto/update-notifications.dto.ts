import { NotificationChannel } from '@prisma/client';
import type { List } from '@kanopa/types';
import { IsArray, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateNotificationsDto {
  @IsBoolean()
  @ApiProperty()
  notificationsEnabled: boolean;

  @IsArray()
  @IsEnum(NotificationChannel, { each: true })
  @ApiProperty({ enum: NotificationChannel, isArray: true })
  notificationChannels: List<NotificationChannel>;
}
