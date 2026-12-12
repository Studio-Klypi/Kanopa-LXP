import { ApiProperty } from '@nestjs/swagger';
import { FileCategory, SectionUpload } from '@prisma/client';
import type { List } from '@kanopa/types';
import { TranslationEntity } from '../../translation.entity';

export class SectionUploadEntity {
  @ApiProperty({ type: TranslationEntity }) instructions: TranslationEntity;
  @ApiProperty({ enum: FileCategory, isArray: true })
  acceptedTypes: List<FileCategory>;
  @ApiProperty() maxFiles: number;
  @ApiProperty() maxSizeMb: number;
  @ApiProperty() updatedAt: Date;

  constructor(partial: SectionUpload) {
    this.instructions = new TranslationEntity(partial.instructions);
    this.acceptedTypes = partial.acceptedTypes;
    this.maxFiles = partial.maxFiles;
    this.maxSizeMb = partial.maxSizeMb;
    this.updatedAt = partial.updatedAt;
  }
}
