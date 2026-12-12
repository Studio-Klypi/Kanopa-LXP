import { ApiProperty } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import type { List, Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { TranslationEntity } from '../../translation.entity';
import { AssetEntity } from '../../system/asset.entity';

export class CarouselSlideEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  alt: Nullable<TranslationEntity>;
  @ApiProperty() decorative: boolean;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  title: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  body: Nullable<TranslationEntity>;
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
    partial: Prisma.CarouselSlideGetPayload<{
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
    this.title = partial.title ? new TranslationEntity(partial.title) : null;
    this.body = partial.body ? new TranslationEntity(partial.body) : null;
    this.asset = this.relAsset ? new AssetEntity(this.relAsset) : null;
  }
}

export class SectionCarouselEntity {
  @ApiProperty() loop: boolean;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: CarouselSlideEntity, isArray: true })
  slides: List<CarouselSlideEntity>;

  @Exclude() linkedSlides: List<
    Prisma.CarouselSlideGetPayload<{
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
    partial: Prisma.SectionCarouselGetPayload<{
      include: {
        linkedSlides: {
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

    this.slides = this.linkedSlides.map(
      (slide) => new CarouselSlideEntity(slide),
    );
  }
}
