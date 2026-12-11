import {
  Device,
  DeviceOs,
  DevicePlatform,
  Prisma,
  Session,
} from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import type { List, Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { UserEntity } from './user.entity';

export class DeviceEntity {
  @ApiProperty() id: string;
  @ApiProperty() agent: string;
  @ApiProperty({ type: String, nullable: true }) browser: Nullable<string>;
  @ApiProperty({ enum: DevicePlatform, nullable: true })
  platform: Nullable<DevicePlatform>;
  @ApiProperty({ enum: DeviceOs, nullable: true }) os: Nullable<DeviceOs>;
  @ApiProperty() firstSeenAt: Date;
  @ApiProperty() lastSeenAt: Date;
  @ApiProperty() connected: boolean;
  @ApiProperty() current: boolean;

  @ApiProperty({ type: UserEntity }) user: UserEntity;

  @Exclude() relUser: Prisma.UserGetPayload<{
    include: {
      linkedPreferences: true;
    };
  }>;
  @Exclude() linkedSessions: List<Session>;

  constructor(partial: Partial<Device>, currentId?: string) {
    Object.assign(this, partial);

    this.user = new UserEntity(this.relUser);
    this.connected = this.linkedSessions.length > 0;
    this.current = this.id === currentId;
  }
}
