import { ApiProperty } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import type { Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { TranslationEntity } from '../../translation.entity';
import { AssetEntity } from '../../system/asset.entity';

export class SectionImageEntity {
  @ApiProperty({ type: TranslationEntity, nullable: true })
  alt: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  caption: Nullable<TranslationEntity>;
  @ApiProperty() decorative: boolean;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: AssetEntity, nullable: true }) asset: Nullable<AssetEntity>;

  @Exclude() assetId: Nullable<string>;
  @Exclude() relAsset: Nullable<
    Prisma.AssetGetPayload<{
      include: {
        relUploader: true;
      };
    }>
  >;

  constructor(
    partial: Prisma.SectionImageGetPayload<{
      include: {
        relAsset: {
          include: {
            relUploader: true;
          };
        };
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.alt = partial.alt ? new TranslationEntity(partial.alt) : null;
    this.caption = partial.caption
      ? new TranslationEntity(partial.caption)
      : null;
    this.asset = this.relAsset ? new AssetEntity(this.relAsset) : null;
  }
}
