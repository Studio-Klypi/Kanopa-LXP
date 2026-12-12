import { ApiProperty } from '@nestjs/swagger';
import { Prisma, TaskItem } from '@prisma/client';
import type { List, Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { TranslationEntity } from '../../translation.entity';

export class TaskItemEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ type: TranslationEntity }) label: TranslationEntity;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  description: Nullable<TranslationEntity>;
  @ApiProperty() required: boolean;
  @ApiProperty() updatedAt: Date;

  constructor(partial: TaskItem) {
    Object.assign(this, partial);

    this.label = new TranslationEntity(partial.label);
    this.description = partial.description
      ? new TranslationEntity(partial.description)
      : null;
  }
}

export class SectionTaskListEntity {
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: TaskItemEntity, isArray: true })
  tasks: List<TaskItemEntity>;

  @Exclude() linkedItems: List<TaskItem>;

  constructor(
    partial: Prisma.SectionTaskListGetPayload<{
      include: {
        linkedItems: true;
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.tasks = this.linkedItems.map((item) => new TaskItemEntity(item));
  }
}
