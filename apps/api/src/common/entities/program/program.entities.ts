import { ApiExtraModels, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import type { List, Nullable } from '@kanopa/types';
import { TranslationEntity } from '../translation.entity';
import { Exclude } from 'class-transformer';
import {
  Language,
  Prisma,
  Program,
  ProgramStatus,
  ProgramVersionState,
  SectionType,
} from '@prisma/client';
import { AssetEntity } from '../system/asset.entity';
import { UserEntity } from '../auth/user.entity';
import { UnlockConditionEntity } from './logic.entity';
import { SectionCarouselEntity } from './sections/carousel.entity';
import { SectionFileEntity } from './sections/file.entity';
import { SectionFormEntity } from './sections/form.entity';
import { SectionImageEntity } from './sections/image.entity';
import { SectionLinkEntity } from './sections/link.entity';
import { SectionQuizEntity } from './sections/quiz.entity';
import { SectionTaskListEntity } from './sections/tasklist.entity';
import { SectionTextEntity } from './sections/text.entity';
import { SectionTimelineEntity } from './sections/timeline.entity';
import { SectionUploadEntity } from './sections/upload.entity';
import { SectionVideoEntity } from './sections/video.entity';

type UserPayload = ConstructorParameters<typeof UserEntity>[0];
type AssetPayload = ConstructorParameters<typeof AssetEntity>[0];
type CarouselPayload = ConstructorParameters<typeof SectionCarouselEntity>[0];
type FilePayload = ConstructorParameters<typeof SectionFileEntity>[0];
type FormPayload = ConstructorParameters<typeof SectionFormEntity>[0];
type ImagePayload = ConstructorParameters<typeof SectionImageEntity>[0];
type LinkPayload = ConstructorParameters<typeof SectionLinkEntity>[0];
type QuizPayload = ConstructorParameters<typeof SectionQuizEntity>[0];
type TaskListPayload = ConstructorParameters<typeof SectionTaskListEntity>[0];
type TextPayload = ConstructorParameters<typeof SectionTextEntity>[0];
type TimelinePayload = ConstructorParameters<typeof SectionTimelineEntity>[0];
type UploadPayload = ConstructorParameters<typeof SectionUploadEntity>[0];
type VideoPayload = ConstructorParameters<typeof SectionVideoEntity>[0];

export type SectionPayload = Prisma.SectionGetPayload<object> & {
  linkedCarousel: Nullable<CarouselPayload>;
  linkedFile: Nullable<FilePayload>;
  linkedForm: Nullable<FormPayload>;
  linkedImage: Nullable<ImagePayload>;
  linkedLink: Nullable<LinkPayload>;
  linkedQuiz: Nullable<QuizPayload>;
  linkedTaskList: Nullable<TaskListPayload>;
  linkedText: Nullable<TextPayload>;
  linkedTimeline: Nullable<TimelinePayload>;
  linkedUpload: Nullable<UploadPayload>;
  linkedVideo: Nullable<VideoPayload>;
};
export type ContentPayload = Prisma.ContentGetPayload<object> & {
  linkedSections?: List<SectionPayload>;
};
export type StagePayload = Prisma.StageGetPayload<object> & {
  relCover?: Nullable<AssetPayload>;
  linkedContents?: List<ContentPayload>;
};
export type ProgramVersionPayload = Prisma.ProgramVersionGetPayload<object> & {
  relPublisher: Nullable<UserPayload>;
  relLastEditor: Nullable<UserPayload>;
  linkedStages?: List<StagePayload>;
  linkedConditions?: List<
    ConstructorParameters<typeof UnlockConditionEntity>[0]
  >;
};

@ApiExtraModels(
  SectionCarouselEntity,
  SectionFileEntity,
  SectionFormEntity,
  SectionImageEntity,
  SectionLinkEntity,
  SectionQuizEntity,
  SectionTaskListEntity,
  SectionTextEntity,
  SectionTimelineEntity,
  SectionUploadEntity,
  SectionVideoEntity,
)
export class SectionEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ enum: SectionType }) type: SectionType;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  title: Nullable<TranslationEntity>;
  @ApiProperty() displayTitle: boolean;
  @ApiProperty() required: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({
    nullable: true,
    oneOf: [
      { $ref: getSchemaPath(SectionCarouselEntity) },
      { $ref: getSchemaPath(SectionFileEntity) },
      { $ref: getSchemaPath(SectionFormEntity) },
      { $ref: getSchemaPath(SectionImageEntity) },
      { $ref: getSchemaPath(SectionLinkEntity) },
      { $ref: getSchemaPath(SectionQuizEntity) },
      { $ref: getSchemaPath(SectionTaskListEntity) },
      { $ref: getSchemaPath(SectionTextEntity) },
      { $ref: getSchemaPath(SectionTimelineEntity) },
      { $ref: getSchemaPath(SectionUploadEntity) },
      { $ref: getSchemaPath(SectionVideoEntity) },
    ],
  })
  config: Nullable<
    | SectionCarouselEntity
    | SectionFileEntity
    | SectionFormEntity
    | SectionImageEntity
    | SectionLinkEntity
    | SectionQuizEntity
    | SectionTaskListEntity
    | SectionTextEntity
    | SectionTimelineEntity
    | SectionUploadEntity
    | SectionVideoEntity
  >;

  @Exclude() contentId: string;
  @Exclude() versionId: string;
  @Exclude() organizationId: string;
  @Exclude() linkedCarousel: Nullable<CarouselPayload>;
  @Exclude() linkedFile: Nullable<FilePayload>;
  @Exclude() linkedForm: Nullable<FormPayload>;
  @Exclude() linkedImage: Nullable<ImagePayload>;
  @Exclude() linkedLink: Nullable<LinkPayload>;
  @Exclude() linkedQuiz: Nullable<QuizPayload>;
  @Exclude() linkedTaskList: Nullable<TaskListPayload>;
  @Exclude() linkedText: Nullable<TextPayload>;
  @Exclude() linkedTimeline: Nullable<TimelinePayload>;
  @Exclude() linkedUpload: Nullable<UploadPayload>;
  @Exclude() linkedVideo: Nullable<VideoPayload>;

  constructor(partial: SectionPayload) {
    Object.assign(this, partial);

    this.title = partial.title ? new TranslationEntity(partial.title) : null;

    switch (this.type) {
      case SectionType.carousel:
        this.config = this.linkedCarousel
          ? new SectionCarouselEntity(this.linkedCarousel)
          : null;
        break;
      case SectionType.file:
        this.config = this.linkedFile
          ? new SectionFileEntity(this.linkedFile)
          : null;
        break;
      case SectionType.form:
        this.config = this.linkedForm
          ? new SectionFormEntity(this.linkedForm)
          : null;
        break;
      case SectionType.image:
        this.config = this.linkedImage
          ? new SectionImageEntity(this.linkedImage)
          : null;
        break;
      case SectionType.link:
        this.config = this.linkedLink
          ? new SectionLinkEntity(this.linkedLink)
          : null;
        break;
      case SectionType.quiz:
        this.config = this.linkedQuiz
          ? new SectionQuizEntity(this.linkedQuiz)
          : null;
        break;
      case SectionType.tasklist:
        this.config = this.linkedTaskList
          ? new SectionTaskListEntity(this.linkedTaskList)
          : null;
        break;
      case SectionType.text:
        this.config = this.linkedText
          ? new SectionTextEntity(this.linkedText)
          : null;
        break;
      case SectionType.timeline:
        this.config = this.linkedTimeline
          ? new SectionTimelineEntity(this.linkedTimeline)
          : null;
        break;
      case SectionType.upload:
        this.config = this.linkedUpload
          ? new SectionUploadEntity(this.linkedUpload)
          : null;
        break;
      case SectionType.video:
        this.config = this.linkedVideo
          ? new SectionVideoEntity(this.linkedVideo)
          : null;
        break;
    }
  }
}

export class ContentEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ type: TranslationEntity }) title: TranslationEntity;
  @ApiProperty() required: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: SectionEntity, isArray: true })
  sections: List<SectionEntity>;

  @Exclude() stageId: string;
  @Exclude() versionId: string;
  @Exclude() organizationId: string;
  @Exclude() linkedSections?: List<SectionPayload>;

  constructor(partial: ContentPayload) {
    Object.assign(this, partial);

    this.title = new TranslationEntity(partial.title);
    this.sections =
      this.linkedSections?.map((section) => new SectionEntity(section)) ?? [];
  }
}

export class StageEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ type: TranslationEntity }) title: TranslationEntity;
  @ApiProperty({ type: TranslationEntity }) description: TranslationEntity;
  @ApiProperty() required: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: AssetEntity, nullable: true })
  cover: Nullable<AssetEntity>;
  @ApiProperty({ type: ContentEntity, isArray: true })
  contents: List<ContentEntity>;

  @Exclude() versionId: string;
  @Exclude() organizationId: string;
  @Exclude() coverId: Nullable<string>;
  @Exclude() relCover: Nullable<AssetPayload>;
  @Exclude() linkedContents?: List<ContentPayload>;

  constructor(partial: StagePayload) {
    Object.assign(this, partial);

    this.title = new TranslationEntity(partial.title);
    this.description = new TranslationEntity(partial.description);
    this.cover = this.relCover ? new AssetEntity(this.relCover) : null;
    this.contents =
      this.linkedContents?.map((content) => new ContentEntity(content)) ?? [];
  }
}

export class ProgramVersionEntity {
  @ApiProperty() id: string;
  @ApiProperty({ enum: ProgramVersionState }) state: ProgramVersionState;
  @ApiProperty({ type: Number, nullable: true }) number: Nullable<number>;
  @ApiProperty({ enum: Language, isArray: true }) languages: List<Language>;
  @ApiProperty({ type: String, nullable: true }) changelog: Nullable<string>;
  @ApiProperty() revision: number;
  @ApiProperty({ type: Date, nullable: true }) publishedAt: Nullable<Date>;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: UserEntity, nullable: true })
  publisher: Nullable<UserEntity>;
  @ApiProperty({ type: UserEntity, nullable: true })
  lastEditor: Nullable<UserEntity>;
  @ApiProperty({ type: StageEntity, isArray: true })
  stages: List<StageEntity>;
  @ApiProperty({ type: () => UnlockConditionEntity, isArray: true })
  conditions: List<UnlockConditionEntity>;

  @Exclude() programId: string;
  @Exclude() organizationId: string;
  @Exclude() publishedById: Nullable<string>;
  @Exclude() lastEditedById: Nullable<string>;
  @Exclude() relPublisher: Nullable<UserPayload>;
  @Exclude() relLastEditor: Nullable<UserPayload>;
  @Exclude() linkedStages?: List<StagePayload>;
  @Exclude() linkedConditions?: List<
    ConstructorParameters<typeof UnlockConditionEntity>[0]
  >;

  constructor(partial: ProgramVersionPayload) {
    Object.assign(this, partial);

    this.publisher = this.relPublisher
      ? new UserEntity(this.relPublisher)
      : null;
    this.lastEditor = this.relLastEditor
      ? new UserEntity(this.relLastEditor)
      : null;
    this.stages =
      this.linkedStages?.map((stage) => new StageEntity(stage)) ?? [];
    this.conditions =
      this.linkedConditions?.map(
        (condition) => new UnlockConditionEntity(condition),
      ) ?? [];
  }
}

export class ProgramEntity {
  @ApiProperty() id: string;
  @ApiProperty({ enum: ProgramStatus }) status: ProgramStatus;
  @ApiProperty() slug: string;
  @ApiProperty({ type: TranslationEntity }) title: TranslationEntity;
  @ApiProperty({ type: TranslationEntity }) description: TranslationEntity;
  @ApiProperty() nextVersionNumber: number;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiProperty({ type: Date, nullable: true }) archivedAt: Nullable<Date>;

  @ApiProperty({ type: UserEntity, nullable: true })
  creator: Nullable<UserEntity>;
  @ApiProperty({ type: ProgramVersionEntity })
  draftVersion: ProgramVersionEntity;
  @ApiProperty({ type: ProgramVersionEntity, nullable: true })
  lastPublishedVersion: Nullable<ProgramVersionEntity>;
  @ApiProperty({ type: AssetEntity, nullable: true })
  cover: Nullable<AssetEntity>;
  @ApiProperty({ type: ProgramVersionEntity, isArray: true })
  versions: List<ProgramVersionEntity>;

  @Exclude() organizationId: string;
  @Exclude() duplicatedFromId: Nullable<string>;
  @Exclude() draftVersionId: Nullable<string>;
  @Exclude() publishedVersionId: Nullable<string>;
  @Exclude() createdById: Nullable<string>;
  @Exclude() coverId: Nullable<string>;
  @Exclude() relCreator: Nullable<UserPayload>;
  @Exclude() relDraftVersion: Nullable<ProgramVersionPayload>;
  @Exclude() relPublishedVersion: Nullable<ProgramVersionPayload>;
  @Exclude() relCover: Nullable<AssetPayload>;
  @Exclude() linkedVersions?: List<ProgramVersionPayload>;

  constructor(partial: Partial<Program> & Record<string, unknown>) {
    Object.assign(this, partial);

    this.title = new TranslationEntity((partial as Program).title);
    this.description = new TranslationEntity(
      (partial as Program).description,
    );
    this.creator = this.relCreator ? new UserEntity(this.relCreator) : null;
    this.cover = this.relCover ? new AssetEntity(this.relCover) : null;

    if (!this.relDraftVersion)
      throw new Error('Program draft version not provided.');
    this.draftVersion = new ProgramVersionEntity(this.relDraftVersion);

    this.lastPublishedVersion = this.relPublishedVersion
      ? new ProgramVersionEntity(this.relPublishedVersion)
      : null;

    this.versions =
      this.linkedVersions?.map(
        (version) => new ProgramVersionEntity(version),
      ) ?? [];
  }
}
