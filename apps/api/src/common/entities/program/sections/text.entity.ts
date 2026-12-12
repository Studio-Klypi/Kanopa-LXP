import { ApiProperty } from '@nestjs/swagger';
import { SectionText } from '@prisma/client';
import type { Translated } from '@kanopa/types';
import { TranslationEntity } from '../../translation.entity';

export class SectionTextEntity {
  @ApiProperty({ type: TranslationEntity }) body: TranslationEntity;
  @ApiProperty({ type: Object }) wordCount: Translated<number>;
  @ApiProperty() updatedAt: Date;

  constructor(partial: SectionText) {
    this.body = new TranslationEntity(partial.body);
    this.wordCount = partial.wordCount as unknown as Translated<number>;
    this.updatedAt = partial.updatedAt;
  }
}
