import { ApiProperty } from '@nestjs/swagger';
import { Language, Prisma } from '@prisma/client';

export class TranslationEntity {
  @ApiProperty() [Language.fr]: string;

  constructor(input: Prisma.JsonValue) {
    Object.assign(this, input);
  }
}
