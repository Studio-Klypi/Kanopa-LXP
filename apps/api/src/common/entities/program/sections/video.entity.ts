import { ApiProperty } from '@nestjs/swagger';
import { SectionVideo, VideoProvider } from '@prisma/client';
import type { Nullable, Translated } from '@kanopa/types';
import { TranslationEntity } from '../../translation.entity';

export class SectionVideoEntity {
  @ApiProperty({ enum: VideoProvider }) provider: VideoProvider;
  @ApiProperty() externalId: string;
  @ApiProperty({ type: String, nullable: true })
  externalHash: Nullable<string>;
  @ApiProperty({ type: Object, nullable: true })
  externalIdByLang: Nullable<Translated<{ id: string; hash: Nullable<string> }>>;
  @ApiProperty({ type: Number, nullable: true })
  startSeconds: Nullable<number>;
  @ApiProperty({ type: Number, nullable: true }) endSeconds: Nullable<number>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  transcript: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  title: Nullable<TranslationEntity>;
  @ApiProperty({ type: String, nullable: true })
  thumbnailUrl: Nullable<string>;
  @ApiProperty({ type: Number, nullable: true })
  durationSeconds: Nullable<number>;
  @ApiProperty() updatedAt: Date;

  constructor(partial: SectionVideo) {
    Object.assign(this, partial);

    this.externalIdByLang = partial.externalIdByLang as unknown as Nullable<
      Translated<{ id: string; hash: Nullable<string> }>
    >;
    this.transcript = partial.transcript
      ? new TranslationEntity(partial.transcript)
      : null;
    this.title = partial.title ? new TranslationEntity(partial.title) : null;
  }
}
