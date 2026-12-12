import { ApiProperty } from '@nestjs/swagger';
import { LinkDisplay, LinkTarget, Prisma } from '@prisma/client';
import type { Nullable, Translated } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { TranslationEntity } from '../../translation.entity';
import { AssetEntity } from '../../system/asset.entity';

export class SectionLinkEntity {
  @ApiProperty() url: string;
  @ApiProperty({ type: Object, nullable: true })
  urlByLang: Nullable<Translated>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  label: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  description: Nullable<TranslationEntity>;
  @ApiProperty({ enum: LinkDisplay }) display: LinkDisplay;
  @ApiProperty({ enum: LinkTarget }) target: LinkTarget;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  ogTitle: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  ogDescription: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  ogSiteName: Nullable<TranslationEntity>;
  @ApiProperty({ type: Date, nullable: true }) fetchedAt: Nullable<Date>;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: AssetEntity, nullable: true })
  ogImageAsset: Nullable<AssetEntity>;

  @Exclude() ogImageAssetId: Nullable<string>;
  @Exclude() relAsset: Nullable<
    Prisma.AssetGetPayload<{
      include: {
        relUploader: true;
      };
    }>
  >;

  constructor(
    partial: Prisma.SectionLinkGetPayload<{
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

    this.urlByLang = partial.urlByLang as unknown as Nullable<Translated>;
    this.label = partial.label ? new TranslationEntity(partial.label) : null;
    this.description = partial.description
      ? new TranslationEntity(partial.description)
      : null;
    this.ogTitle = partial.ogTitle
      ? new TranslationEntity(partial.ogTitle)
      : null;
    this.ogDescription = partial.ogDescription
      ? new TranslationEntity(partial.ogDescription)
      : null;
    this.ogSiteName = partial.ogSiteName
      ? new TranslationEntity(partial.ogSiteName)
      : null;
    this.ogImageAsset = this.relAsset ? new AssetEntity(this.relAsset) : null;
  }
}
