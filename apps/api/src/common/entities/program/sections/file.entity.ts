import { ApiProperty } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import type { Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { TranslationEntity } from '../../translation.entity';
import { AssetEntity } from '../../system/asset.entity';

export class SectionFileEntity {
  @ApiProperty({ type: TranslationEntity, nullable: true })
  label: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  description: Nullable<TranslationEntity>;
  @ApiProperty() allowDownload: boolean;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: AssetEntity, nullable: true }) asset: Nullable<AssetEntity>;

  @Exclude() assetId: Nullable<string>;
  @Exclude() assetIdByLang: Nullable<Prisma.JsonValue>;
  @Exclude() relAsset: Nullable<
    Prisma.AssetGetPayload<{
      include: {
        relUploader: true;
      };
    }>
  >;

  constructor(
    partial: Prisma.SectionFileGetPayload<{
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

    this.label = partial.label ? new TranslationEntity(partial.label) : null;
    this.description = partial.description
      ? new TranslationEntity(partial.description)
      : null;
    this.asset = this.relAsset ? new AssetEntity(this.relAsset) : null;
  }
}
