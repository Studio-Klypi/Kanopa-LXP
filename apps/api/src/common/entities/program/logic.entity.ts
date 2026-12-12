import { ApiProperty } from '@nestjs/swagger';
import { Prisma, UnlockConditionType } from '@prisma/client';
import type { Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { StageEntity, ContentEntity } from './program.entities';

export class UnlockConditionEntity {
  @ApiProperty() id: string;
  @ApiProperty({ enum: UnlockConditionType }) type: UnlockConditionType;
  @ApiProperty({ type: Number, nullable: true }) days: Nullable<number>;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: () => StageEntity, nullable: true })
  stage: Nullable<StageEntity>;
  @ApiProperty({ type: () => ContentEntity, nullable: true })
  content: Nullable<ContentEntity>;
  @ApiProperty({ type: () => StageEntity, nullable: true })
  requiredStage: Nullable<StageEntity>;
  @ApiProperty({ type: () => ContentEntity, nullable: true })
  requiredContent: Nullable<ContentEntity>;

  @Exclude() versionId: string;
  @Exclude() organizationId: string;
  @Exclude() stageId: Nullable<string>;
  @Exclude() contentId: Nullable<string>;
  @Exclude() requiredContentId: Nullable<string>;
  @Exclude() requiredStageId: Nullable<string>;
  @Exclude() relVersion: Prisma.ProgramVersionGetPayload<object>;
  @Exclude() relStage: Nullable<Prisma.StageGetPayload<object>>;
  @Exclude() relContent: Nullable<Prisma.ContentGetPayload<object>>;
  @Exclude() relRequiredStage: Nullable<Prisma.StageGetPayload<object>>;
  @Exclude() relRequiredContent: Nullable<Prisma.ContentGetPayload<object>>;

  constructor(
    partial: Prisma.UnlockConditionGetPayload<{
      include: {
        relStage: true;
        relContent: true;
        relRequiredStage: true;
        relRequiredContent: true;
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.stage = this.relStage ? new StageEntity(this.relStage) : null;
    this.content = this.relContent ? new ContentEntity(this.relContent) : null;
    this.requiredStage = this.relRequiredStage
      ? new StageEntity(this.relRequiredStage)
      : null;
    this.requiredContent = this.relRequiredContent
      ? new ContentEntity(this.relRequiredContent)
      : null;
  }
}
