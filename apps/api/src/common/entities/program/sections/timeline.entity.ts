import { ApiProperty } from '@nestjs/swagger';
import { Prisma, TimelineOrientation } from '@prisma/client';
import type { List, Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { TranslationEntity } from '../../translation.entity';
import { AssetEntity } from '../../system/asset.entity';

export class TimelineItemEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ type: TranslationEntity }) label: TranslationEntity;
  @ApiProperty({ type: TranslationEntity }) title: TranslationEntity;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  body: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  imageAlt: Nullable<TranslationEntity>;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: AssetEntity, nullable: true })
  asset: Nullable<AssetEntity>;

  @Exclude() assetId: Nullable<string>;
  @Exclude() relAsset: Nullable<
    Prisma.AssetGetPayload<{
      include: {
        relUploader: true;
      };
    }>
  >;

  constructor(
    partial: Prisma.TimelineItemGetPayload<{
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

    this.label = new TranslationEntity(partial.label);
    this.title = new TranslationEntity(partial.title);
    this.body = partial.body ? new TranslationEntity(partial.body) : null;
    this.imageAlt = partial.imageAlt
      ? new TranslationEntity(partial.imageAlt)
      : null;
    this.asset = this.relAsset ? new AssetEntity(this.relAsset) : null;
  }
}

export class SectionTimelineEntity {
  @ApiProperty({ enum: TimelineOrientation }) orientation: TimelineOrientation;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: TimelineItemEntity, isArray: true })
  items: List<TimelineItemEntity>;

  @Exclude() linkedItems: List<
    Prisma.TimelineItemGetPayload<{
      include: {
        relAsset: {
          include: {
            relUploader: true;
          };
        };
      };
    }>
  >;

  constructor(
    partial: Prisma.SectionTimelineGetPayload<{
      include: {
        linkedItems: {
          include: {
            relAsset: {
              include: {
                relUploader: true;
              };
            };
          };
        };
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.items = this.linkedItems.map((item) => new TimelineItemEntity(item));
  }
}
