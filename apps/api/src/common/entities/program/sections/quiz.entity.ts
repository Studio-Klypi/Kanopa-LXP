import { ApiProperty } from '@nestjs/swagger';
import { Prisma, QuizQuestionType } from '@prisma/client';
import type { List, Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { TranslationEntity } from '../../translation.entity';
import { AssetEntity } from '../../system/asset.entity';

export class QuizQuestionOptionEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ type: TranslationEntity }) label: TranslationEntity;
  @ApiProperty() isCorrect: boolean;
  @ApiProperty() updatedAt: Date;

  constructor(partial: Prisma.QuizQuestionOptionGetPayload<object>) {
    Object.assign(this, partial);

    this.label = new TranslationEntity(partial.label);
  }
}

export class QuizQuestionEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ enum: QuizQuestionType }) type: QuizQuestionType;
  @ApiProperty({ type: TranslationEntity }) prompt: TranslationEntity;
  @ApiProperty() required: boolean;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  explanation: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  imageAlt: Nullable<TranslationEntity>;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: AssetEntity, nullable: true })
  asset: Nullable<AssetEntity>;
  @ApiProperty({ type: QuizQuestionOptionEntity, isArray: true })
  options: List<QuizQuestionOptionEntity>;

  @Exclude() assetId: Nullable<string>;
  @Exclude() relAsset: Nullable<
    Prisma.AssetGetPayload<{
      include: {
        relUploader: true;
      };
    }>
  >;
  @Exclude() linkedOptions: List<Prisma.QuizQuestionOptionGetPayload<object>>;

  constructor(
    partial: Prisma.QuizQuestionGetPayload<{
      include: {
        relAsset: {
          include: {
            relUploader: true;
          };
        };
        linkedOptions: true;
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.prompt = new TranslationEntity(partial.prompt);
    this.explanation = partial.explanation
      ? new TranslationEntity(partial.explanation)
      : null;
    this.imageAlt = partial.imageAlt
      ? new TranslationEntity(partial.imageAlt)
      : null;
    this.asset = this.relAsset ? new AssetEntity(this.relAsset) : null;
    this.options = this.linkedOptions.map(
      (option) => new QuizQuestionOptionEntity(option),
    );
  }
}

export class SectionQuizEntity {
  @ApiProperty({ type: TranslationEntity, nullable: true })
  intro: Nullable<TranslationEntity>;
  @ApiProperty() shuffleQuestions: boolean;
  @ApiProperty() shuffleOptions: boolean;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: QuizQuestionEntity, isArray: true })
  questions: List<QuizQuestionEntity>;

  @Exclude() linkedQuestions: List<
    Prisma.QuizQuestionGetPayload<{
      include: {
        relAsset: {
          include: {
            relUploader: true;
          };
        };
        linkedOptions: true;
      };
    }>
  >;

  constructor(
    partial: Prisma.SectionQuizGetPayload<{
      include: {
        linkedQuestions: {
          include: {
            relAsset: {
              include: {
                relUploader: true;
              };
            };
            linkedOptions: true;
          };
        };
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.intro = partial.intro ? new TranslationEntity(partial.intro) : null;
    this.questions = this.linkedQuestions.map(
      (question) => new QuizQuestionEntity(question),
    );
  }
}
