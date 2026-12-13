import { ApiProperty } from '@nestjs/swagger';
import { Language, Prisma } from '@prisma/client';
import type { Nullable } from '@kanopa/types';

export class TranslationEntity {
  @ApiProperty({ type: String, nullable: true, required: false })
  [Language.fr]?: Nullable<string>;
  @ApiProperty({ type: String, nullable: true, required: false })
  [Language.en]?: Nullable<string>;
  @ApiProperty({ type: String, nullable: true, required: false })
  [Language.de]?: Nullable<string>;
  @ApiProperty({ type: String, nullable: true, required: false })
  [Language.es]?: Nullable<string>;
  @ApiProperty({ type: String, nullable: true, required: false })
  [Language.ja]?: Nullable<string>;

  constructor(input: Prisma.JsonValue) {
    Object.assign(this, input);
  }
}
