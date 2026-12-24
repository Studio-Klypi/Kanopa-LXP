import { AssetPurpose, AssetStatus, AssetVisibility, Prisma } from '@prisma/client';
import type { Nullable } from '@kanopa/types';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { UserEntity } from '../auth/user.entity';
import { SignedUrlUtils } from '../../utils/signed-url.utils';

export class AssetEntity {
  @ApiProperty() id: string;
  @ApiProperty({ enum: AssetPurpose }) purpose: AssetPurpose;
  @ApiProperty({ enum: AssetVisibility }) visibility: AssetVisibility;
  @ApiProperty() originalName: string;
  @ApiProperty() mimeType: string;
  @ApiProperty({ enum: AssetStatus }) status: AssetStatus;
  @ApiProperty({ type: Number, nullable: true }) width: Nullable<number>;
  @ApiProperty({ type: Number, nullable: true }) height: Nullable<number>;
  @ApiProperty() size: number;
  @ApiProperty({ type: Number, nullable: true })
  durationSeconds: Nullable<number>;
  @ApiProperty({ type: String, nullable: true }) url: Nullable<string>;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: Date, nullable: true }) readyAt: Nullable<Date>;

  @ApiProperty({ type: () => UserEntity, nullable: true })
  uploader: Nullable<UserEntity>;

  @Exclude() organizationId: string;
  @Exclude() key: string;
  @Exclude() uploadedById: Nullable<string>;
  @Exclude() relUploader: Nullable<
    Prisma.UserGetPayload<{ include: { linkedPreferences: true } }>
  >;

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
      ...(partial.size !== undefined && { size: Number(partial.size) }),
    });
    this.uploader = this.relUploader ? new UserEntity(this.relUploader) : null;
    this.url = this.computeUrl();
  }

  private computeUrl(): Nullable<string> {
    if (this.status !== AssetStatus.ready) return null;

    if (this.visibility === AssetVisibility.public)
      return `${process.env.PUBLIC_FILES_BASE_URL}/${this.key}`;

    return SignedUrlUtils.buildPrivateUrl(this.key);
  }
}
