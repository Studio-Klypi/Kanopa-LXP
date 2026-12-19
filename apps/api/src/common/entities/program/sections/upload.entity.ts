import { ApiProperty } from '@nestjs/swagger';
import { FileCategory, SectionUpload } from '@prisma/client';
import type { List, Nullable } from '@kanopa/types';
import { TranslationEntity } from '../../translation.entity';

export class SectionUploadEntity {
  @ApiProperty({ type: TranslationEntity, nullable: true })
  instructions: Nullable<TranslationEntity>;
  @ApiProperty({ enum: FileCategory, isArray: true })
  acceptedTypes: List<FileCategory>;
  @ApiProperty() maxFiles: number;
  @ApiProperty() maxSizeMb: number;
  @ApiProperty() updatedAt: Date;

  constructor(partial: SectionUpload) {
    this.instructions = partial.instructions
      ? new TranslationEntity(partial.instructions)
      : null;
    this.acceptedTypes = partial.acceptedTypes;
    this.maxFiles = partial.maxFiles;
    this.maxSizeMb = partial.maxSizeMb;
    this.updatedAt = partial.updatedAt;
  }
}
