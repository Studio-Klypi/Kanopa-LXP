import { AssetStatus, Prisma, User } from '@prisma/client';
import type { Nullable } from '@kanopa/types';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { UserEntity } from '../auth/user.entity';

export class AssetEntity {
  @ApiProperty() id: string;
  @ApiProperty() originalName: string;
  @ApiProperty() mimeType: string;
  @ApiProperty({ enum: AssetStatus }) status: AssetStatus;
  @ApiProperty({ type: Number, nullable: true }) width: Nullable<number>;
  @ApiProperty({ type: Number, nullable: true }) height: Nullable<number>;
  @ApiProperty() size: number;
  @ApiProperty({ type: Number, nullable: true })
  durationSeconds: Nullable<number>;
  @ApiProperty() createdAt: Date;

  @ApiProperty({ type: UserEntity, nullable: true })
  uploader: Nullable<UserEntity>;

  @Exclude() organizationId: string;
  @Exclude() key: string;
  @Exclude() uploadedById: Nullable<string>;
  @Exclude() relUser: Nullable<User>;

  constructor(
    partial: Partial<
      Prisma.AssetGetPayload<{
        include: {
          relUploader: true;
        };
      }>
    >,
  ) {
    Object.assign(this, {
      ...partial,
      ...(partial.size && { size: Number(partial.size) }),
    });
    this.uploader = this.relUser ? new UserEntity(this.relUser) : null;
  }
}
