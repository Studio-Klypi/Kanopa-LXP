import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DatabaseService } from '../../common/database/database.service';
import {
  CONTENT_INCLUDES,
  PROGRAM_DETAILS_INCLUDES,
  STAGE_INCLUDES,
} from '../../common/constants/program/program.constants';
import type { List, Nullable, Translated, Translation } from '@kanopa/types';
import { ApiResponse, TranslationUtils } from '@kanopa/types';
import {
  ContentEntity,
  ProgramEntity,
  SectionEntity,
  StageEntity,
} from '../../common/entities/program/program.entities';
import { UnlockConditionEntity } from '../../common/entities/program/logic.entity';
import { UNLOCK_CONDITIONS_INCLUDES } from '../../common/constants/program/logic.constants';
import {
  Content,
  Prisma,
  Program,
  Section,
  SectionType,
  Stage,
  UnlockConditionType,
} from '@prisma/client';
import { UpdateProgramCoverDto } from './dto/program/update-cover.dto';
import { CreateStageDto } from './dto/stage/create-stage.dto';
import { UpdateStageDto } from './dto/stage/update-stage.dto';
import { UpdateStageCoverDto } from './dto/stage/update-stage-cover.dto';
import { MoveStageDto } from './dto/stage/move-stage.dto';
import { CreateContentDto } from './dto/content/create-content.dto';
import { UpdateContentDto } from './dto/content/update-content.dto';
import { MoveContentDto } from './dto/content/move-content.dto';
import { CreateSectionDto } from './dto/section/create-section.dto';
import { UpdateSectionDto } from './dto/section/update-section.dto';
import { MoveSectionDto } from './dto/section/move-section.dto';
import { SECTION_INCLUDES } from '../../common/constants/program/section.constants';
import { SECTION_CONFIG_DTO } from './dto/section/config/section-config.registry';
import { UpdateSectionTextConfigDto } from './dto/section/config/update-text-section-config.dto';
import { UpdateSectionImageConfigDto } from './dto/section/config/update-image-section-config.dto';
import { UpdateSectionVideoConfigDto } from './dto/section/config/update-video-section-config.dto';
import { UpdateSectionLinkConfigDto } from './dto/section/config/update-link-section-config.dto';
import { UpdateSectionFileConfigDto } from './dto/section/config/update-file-section-config.dto';
import { UpdateSectionUploadConfigDto } from './dto/section/config/update-upload-section-config.dto';
import { UpdateSectionTimelineConfigDto } from './dto/section/config/update-timeline-section-config.dto';
import { UpdateSectionTaskListConfigDto } from './dto/section/config/update-tasklist-section-config.dto';
import { UpdateSectionQuizConfigDto } from './dto/section/config/update-quiz-section-config.dto';
import { UpdateSectionFormConfigDto } from './dto/section/config/update-form-section-config.dto';
import { UpdateSectionCarouselConfigDto } from './dto/section/config/update-carousel-section-config.dto';
import { CreateConditionDto } from './dto/condition/create-condition.dto';
import { UpdateConditionDto } from './dto/condition/update-condition.dto';

@Injectable()
export class BuilderService {
  private readonly logger = new Logger(BuilderService.name);

  constructor(private readonly db: DatabaseService) {}

  private async exists(
    organizationId: string,
    programId: string,
  ): Promise<Program> {
    const program = await this.db.program.findUnique({
      where: {
        id_organizationId: {
          id: programId,
          organizationId,
        },
      },
    });
    if (!program) throw new NotFoundException('Program not found.');
    return program;
  }
  private async stageExists(
    id: string,
    versionId: string,
    organizationId: string,
  ): Promise<Stage> {
    const stage = await this.db.stage.findUnique({
      where: {
        id_versionId_organizationId: {
          id,
          versionId,
          organizationId,
        },
      },
      include: STAGE_INCLUDES,
    });
    if (!stage) throw new NotFoundException('Program not found.');
    return stage;
  }
  private async contentExists(
    id: string,
    versionId: string,
    organizationId: string,
    stageId: string,
  ): Promise<Content> {
    const content = await this.db.content.findUnique({
      where: {
        id_versionId_organizationId: {
          id,
          versionId,
          organizationId,
        },
        stageId,
      },
      include: CONTENT_INCLUDES,
    });
    if (!content) throw new NotFoundException('Content not found.');
    return content;
  }
  private async sectionExists(
    id: string,
    versionId: string,
    organizationId: string,
    contentId: string,
  ): Promise<Section> {
    const section = await this.db.section.findUnique({
      where: {
        id_versionId_organizationId: {
          id,
          versionId,
          organizationId,
        },
        contentId,
      },
    });
    if (!section) throw new NotFoundException('Section not found.');
    return section;
  }
  /**
   * `moveStage`/`moveContent`/`moveSection` all do the same dance: read a
   * row's current position, shift its siblings to make room, then write the
   * new position. Under Postgres's default Read Committed isolation, two of
   * these running concurrently on the same list (two overlapping drags, or
   * two browser tabs) can each read a position that's about to change under
   * them — the individual statements are fine, but combined they leave the
   * list's positions corrupted, with nothing surfacing it until something
   * else later sorts by `position` and reveals the drift.
   *
   * Running the whole thing at Serializable isolation makes Postgres reject
   * one of the two transactions outright (error code `P2034`) instead of
   * silently interleaving them. `fn` must re-read whatever position it needs
   * from `tx` itself (not from a variable captured before the transaction)
   * so a retry sees a fresh value rather than replaying a stale one.
   */
  private async runSerializedMove<T>(
    fn: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    const maxAttempts = 5;
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.db.$transaction(fn, {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        });
      } catch (e) {
        const isSerializationConflict
          = e instanceof Prisma.PrismaClientKnownRequestError
            && e.code === 'P2034';
        if (!isSerializationConflict || attempt >= maxAttempts) throw e;
      }
    }
  }

  /** Unlike `contentExists`, not scoped to a particular stage — a completion
   * condition's required content may live anywhere in the program. */
  private async contentExistsAnywhere(
    id: string,
    versionId: string,
    organizationId: string,
  ): Promise<Content> {
    const content = await this.db.content.findUnique({
      where: {
        id_versionId_organizationId: {
          id,
          versionId,
          organizationId,
        },
      },
    });
    if (!content) throw new NotFoundException('Required content not found.');
    return content;
  }

  async get(organizationId: string, programId: string) {
    if (!(await this.exists(organizationId, programId)))
      throw new NotFoundException('Program not found.');

    try {
      const program = await this.db.program.findUniqueOrThrow({
        where: {
          id_organizationId: {
            id: programId,
            organizationId,
          },
        },
        include: {
          ...PROGRAM_DETAILS_INCLUDES,
        },
      });

      return new ApiResponse(new ProgramEntity(program));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025')
          throw new NotFoundException('Program not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to recover program. (internal error)',
      );
    }
  }

  async updateCover(
    organizationId: string,
    programId: string,
    dto: UpdateProgramCoverDto,
  ) {
    await this.exists(organizationId, programId);

    try {
      const program = await this.db.program.update({
        where: { id_organizationId: { id: programId, organizationId } },
        data: { coverId: dto.coverId ?? null },
        include: { ...PROGRAM_DETAILS_INCLUDES },
      });

      return new ApiResponse(new ProgramEntity(program));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025')
          throw new NotFoundException('Program not found.');
        if (e.code === 'P2003')
          throw new UnprocessableEntityException('Invalid cover asset.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update program cover. (internal error)',
      );
    }
  }

  // stage
  async createStage(
    userId: string,
    organizationId: string,
    programId: string,
    dto: CreateStageDto,
  ) {
    const program = await this.exists(organizationId, programId);
    if (!program.draftVersionId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    try {
      const draftId = program.draftVersionId;

      const stage = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const last = await tx.stage.aggregate({
          where: { versionId: draftId },
          _max: { position: true },
        });

        return tx.stage.create({
          data: {
            versionId: draftId,
            organizationId,
            position: (last._max.position ?? -1) + 1,
            title: TranslationUtils.buildTranslation(dto.title),
            description: TranslationUtils.buildTranslation(),
          },
          include: {
            ...STAGE_INCLUDES,
          },
        });
      });

      return new ApiResponse(new StageEntity(stage));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to create stage. (internal error)',
      );
    }
  }
  async updateStage(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    dto: UpdateStageDto,
  ) {
    const program = await this.exists(organizationId, programId);
    if (!program.draftVersionId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );
    await this.stageExists(stageId, program.draftVersionId, organizationId);

    try {
      const draftId = program.draftVersionId;
      const stage = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        return tx.stage.update({
          where: {
            id_versionId_organizationId: {
              id: stageId,
              versionId: draftId,
              organizationId,
            },
          },
          data: {
            title: TranslationUtils.buildTranslation(dto.title),
            description: TranslationUtils.buildTranslation(dto.description ?? undefined),
            ...(dto.required !== undefined ? { required: dto.required } : {}),
          },
          include: STAGE_INCLUDES,
        });
      });

      return new ApiResponse(new StageEntity(stage));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update stage. (internal error)',
      );
    }
  }
  async updateStageCover(
    organizationId: string,
    programId: string,
    stageId: string,
    dto: UpdateStageCoverDto,
  ) {
    const program = await this.exists(organizationId, programId);
    if (!program.draftVersionId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );
    await this.stageExists(stageId, program.draftVersionId, organizationId);

    try {
      const stage = await this.db.stage.update({
        where: {
          id_versionId_organizationId: {
            id: stageId,
            versionId: program.draftVersionId,
            organizationId,
          },
        },
        data: { coverId: dto.coverId ?? null },
        include: STAGE_INCLUDES,
      });

      return new ApiResponse(new StageEntity(stage));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025')
          throw new NotFoundException('Stage not found.');
        if (e.code === 'P2003')
          throw new UnprocessableEntityException('Invalid cover asset.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update stage cover. (internal error)',
      );
    }
  }
  async deleteStage(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);

    try {
      await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const contents = await tx.content.findMany({
          where: { stageId, versionId: draftId, organizationId },
          select: { id: true },
        });

        await tx.section.deleteMany({
          where: {
            contentId: { in: contents.map((c) => c.id) },
            versionId: draftId,
            organizationId,
          },
        });

        await tx.content.deleteMany({
          where: { stageId, versionId: draftId, organizationId },
        });

        await tx.stage.delete({
          where: {
            id_versionId_organizationId: {
              id: stageId,
              versionId: draftId,
              organizationId,
            },
          },
        });
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to delete stage. (internal error)',
      );
    }
  }

  async duplicateStage(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);

    try {
      const stage = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const source = await tx.stage.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: stageId,
              versionId: draftId,
              organizationId,
            },
          },
          include: STAGE_INCLUDES,
        });

        await tx.stage.updateMany({
          where: {
            versionId: draftId,
            organizationId,
            position: { gt: source.position },
          },
          data: { position: { increment: 1 } },
        });

        const created = await tx.stage.create({
          data: {
            versionId: draftId,
            organizationId,
            position: source.position + 1,
            title: this.copyJson(source.title),
            description: this.copyJson(source.description),
            coverId: source.coverId,
            required: source.required,
          },
        });

        for (const content of source.linkedContents) {
          await this.cloneContent(
            tx,
            content,
            created.id,
            content.position,
            draftId,
            organizationId,
          );
        }

        const conditions = await tx.unlockCondition.findMany({
          where: { stageId: source.id, versionId: draftId, organizationId },
        });
        for (const condition of conditions) {
          await tx.unlockCondition.create({
            data: {
              versionId: draftId,
              organizationId,
              stageId: created.id,
              contentId: null,
              type: condition.type,
              days: condition.days,
              requiredContentId: condition.requiredContentId,
              requiredStageId: condition.requiredStageId,
            },
          });
        }

        return tx.stage.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: created.id,
              versionId: draftId,
              organizationId,
            },
          },
          include: STAGE_INCLUDES,
        });
      });

      return new ApiResponse(new StageEntity(stage));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to duplicate stage. (internal error)',
      );
    }
  }

  async moveStage(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    dto: MoveStageDto,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);

    try {
      await this.runSerializedMove(async (tx) => {
        await tx.programVersion.update({
          where: { id_organizationId: { id: draftId, organizationId } },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const stage = await tx.stage.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: stageId,
              versionId: draftId,
              organizationId,
            },
          },
        });

        const count = await tx.stage.count({
          where: { versionId: draftId, organizationId },
        });
        const toIndex = Math.min(dto.toIndex, count - 1);
        if (toIndex === stage.position) return;

        if (toIndex > stage.position) {
          await tx.stage.updateMany({
            where: {
              versionId: draftId,
              organizationId,
              position: { gt: stage.position, lte: toIndex },
            },
            data: { position: { decrement: 1 } },
          });
        } else {
          await tx.stage.updateMany({
            where: {
              versionId: draftId,
              organizationId,
              position: { gte: toIndex, lt: stage.position },
            },
            data: { position: { increment: 1 } },
          });
        }

        await tx.stage.update({
          where: {
            id_versionId_organizationId: {
              id: stageId,
              versionId: draftId,
              organizationId,
            },
          },
          data: { position: toIndex },
        });
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to move stage. (internal error)',
      );
    }
  }

  // contents
  async createContent(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    dto: CreateContentDto,
  ) {
    const program = await this.exists(organizationId, programId);
    if (!program.draftVersionId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );
    await this.stageExists(stageId, program.draftVersionId, organizationId);

    try {
      const draftId = program.draftVersionId;
      const content = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const last = await tx.content.aggregate({
          where: {
            versionId: draftId,
            stageId,
          },
          _max: { position: true },
        });

        return tx.content.create({
          data: {
            stageId,
            versionId: draftId,
            organizationId,
            position: (last._max.position ?? -1) + 1,
            title: TranslationUtils.buildTranslation(dto.title),
          },
          include: CONTENT_INCLUDES,
        });
      });

      return new ApiResponse(new ContentEntity(content));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to create content. (internal error)',
      );
    }
  }
  async updateContent(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
    dto: UpdateContentDto,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId) throw new NotFoundException('Program not found.');
    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);

    try {
      const content = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        return tx.content.update({
          where: {
            id_versionId_organizationId: {
              id: contentId,
              versionId: draftId,
              organizationId,
            },
            stageId,
          },
          data: {
            title: TranslationUtils.buildTranslation(dto.title),
            ...(dto.required !== undefined ? { required: dto.required } : {}),
          },
          include: CONTENT_INCLUDES,
        });
      });

      return new ApiResponse(new ContentEntity(content));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update content. (internal error)',
      );
    }
  }
  async duplicateContent(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);

    try {
      const content = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const source = await tx.content.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: contentId,
              versionId: draftId,
              organizationId,
            },
          },
          include: CONTENT_INCLUDES,
        });

        await tx.content.updateMany({
          where: {
            stageId,
            versionId: draftId,
            organizationId,
            position: { gt: source.position },
          },
          data: { position: { increment: 1 } },
        });

        const created = await this.cloneContent(
          tx,
          source,
          stageId,
          source.position + 1,
          draftId,
          organizationId,
        );

        return tx.content.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: created.id,
              versionId: draftId,
              organizationId,
            },
          },
          include: CONTENT_INCLUDES,
        });
      });

      return new ApiResponse(new ContentEntity(content));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to duplicate content. (internal error)',
      );
    }
  }
  async deleteContent(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);

    try {
      await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        await tx.section.deleteMany({
          where: {
            contentId,
            versionId: draftId,
            organizationId,
          },
        });

        return await tx.content.delete({
          where: {
            id_versionId_organizationId: {
              id: contentId,
              versionId: draftId,
              organizationId,
            },
            stageId,
          },
        });
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to delete content. (internal error)',
      );
    }
  }
  async moveContent(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
    dto: MoveContentDto,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);

    const targetStageId = dto.toStageId ?? stageId;
    if (targetStageId !== stageId)
      await this.stageExists(targetStageId, draftId, organizationId);

    try {
      await this.runSerializedMove(async (tx) => {
        await tx.programVersion.update({
          where: { id_organizationId: { id: draftId, organizationId } },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const content = await tx.content.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: contentId,
              versionId: draftId,
              organizationId,
            },
          },
        });

        if (targetStageId === stageId) {
          const count = await tx.content.count({
            where: { stageId, versionId: draftId, organizationId },
          });
          const toIndex = Math.min(dto.toIndex, count - 1);
          if (toIndex === content.position) return;

          if (toIndex > content.position) {
            await tx.content.updateMany({
              where: {
                stageId,
                versionId: draftId,
                organizationId,
                position: { gt: content.position, lte: toIndex },
              },
              data: { position: { decrement: 1 } },
            });
          } else {
            await tx.content.updateMany({
              where: {
                stageId,
                versionId: draftId,
                organizationId,
                position: { gte: toIndex, lt: content.position },
              },
              data: { position: { increment: 1 } },
            });
          }

          await tx.content.update({
            where: {
              id_versionId_organizationId: {
                id: contentId,
                versionId: draftId,
                organizationId,
              },
              stageId,
            },
            data: { position: toIndex },
          });
          return;
        }

        const count = await tx.content.count({
          where: {
            stageId: targetStageId,
            versionId: draftId,
            organizationId,
          },
        });
        const toIndex = Math.min(dto.toIndex, count);

        await tx.content.updateMany({
          where: {
            stageId,
            versionId: draftId,
            organizationId,
            position: { gt: content.position },
          },
          data: { position: { decrement: 1 } },
        });
        await tx.content.updateMany({
          where: {
            stageId: targetStageId,
            versionId: draftId,
            organizationId,
            position: { gte: toIndex },
          },
          data: { position: { increment: 1 } },
        });

        await tx.content.update({
          where: {
            id_versionId_organizationId: {
              id: contentId,
              versionId: draftId,
              organizationId,
            },
            stageId,
          },
          data: { stageId: targetStageId, position: toIndex },
        });
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to move content. (internal error)',
      );
    }
  }

  // sections
  async createSection(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
    dto: CreateSectionDto,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);

    try {
      const section = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        return tx.section.create({
          data: {
            contentId,
            versionId: draftId,
            organizationId,
            type: dto.type,
          },
          include: SECTION_INCLUDES,
        });
      });

      return new ApiResponse(new SectionEntity(section));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to create section. (internal error)',
      );
    }
  }
  async updateSection(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
    sectionId: string,
    dto: UpdateSectionDto,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);
    await this.sectionExists(sectionId, draftId, organizationId, contentId);

    try {
      const section = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        return tx.section.update({
          where: {
            id_versionId_organizationId: {
              id: sectionId,
              versionId: draftId,
              organizationId,
            },
            contentId,
          },
          data: {
            title: this.patchTranslation(dto.title),
            displayTitle: dto.displayTitle,
            required: dto.required,
          },
          include: SECTION_INCLUDES,
        });
      });

      return new ApiResponse(new SectionEntity(section));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update section. (internal error)',
      );
    }
  }
  async deleteSection(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
    sectionId: string,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);
    await this.sectionExists(sectionId, draftId, organizationId, contentId);

    try {
      await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        return await tx.section.delete({
          where: {
            id_versionId_organizationId: {
              id: sectionId,
              versionId: draftId,
              organizationId,
            },
            relContent: {
              id: contentId,
              stageId,
            },
          },
        });
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to delete section. (internal error)',
      );
    }
  }
  async duplicateSection(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
    sectionId: string,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);
    await this.sectionExists(sectionId, draftId, organizationId, contentId);

    try {
      const section = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const source = await tx.section.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: sectionId,
              versionId: draftId,
              organizationId,
            },
          },
          include: SECTION_INCLUDES,
        });

        await tx.section.updateMany({
          where: {
            contentId,
            versionId: draftId,
            organizationId,
            position: { gt: source.position },
          },
          data: { position: { increment: 1 } },
        });

        const created = await this.cloneSection(
          tx,
          source,
          contentId,
          source.position + 1,
          draftId,
          organizationId,
        );

        return tx.section.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: created.id,
              versionId: draftId,
              organizationId,
            },
          },
          include: SECTION_INCLUDES,
        });
      });

      return new ApiResponse(new SectionEntity(section));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to duplicate section. (internal error)',
      );
    }
  }

  private copyJson(value: Prisma.JsonValue | null) {
    return value === null ? Prisma.JsonNull : (value as Prisma.InputJsonValue);
  }

  private async cloneContent(
    tx: Prisma.TransactionClient,
    source: Prisma.ContentGetPayload<{ include: typeof CONTENT_INCLUDES }>,
    stageId: string,
    position: number,
    versionId: string,
    organizationId: string,
  ) {
    const created = await tx.content.create({
      data: {
        stageId,
        versionId,
        organizationId,
        position,
        title: this.copyJson(source.title),
        required: source.required,
      },
    });

    for (const section of source.linkedSections) {
      await this.cloneSection(
        tx,
        section,
        created.id,
        section.position,
        versionId,
        organizationId,
      );
    }

    // only the conditions gating this content itself are cloned — not any
    // condition elsewhere that requires *this* content's completion, which
    // should keep pointing at the original, not silently also depend on the
    // new copy.
    const conditions = await tx.unlockCondition.findMany({
      where: { contentId: source.id, versionId, organizationId },
    });
    for (const condition of conditions) {
      await tx.unlockCondition.create({
        data: {
          versionId,
          organizationId,
          contentId: created.id,
          stageId: null,
          type: condition.type,
          days: condition.days,
          requiredContentId: condition.requiredContentId,
          requiredStageId: condition.requiredStageId,
        },
      });
    }

    return created;
  }

  private async cloneSection(
    tx: Prisma.TransactionClient,
    source: Prisma.SectionGetPayload<{ include: typeof SECTION_INCLUDES }>,
    contentId: string,
    position: number,
    versionId: string,
    organizationId: string,
  ) {
    const created = await tx.section.create({
      data: {
        contentId,
        versionId,
        organizationId,
        position,
        type: source.type,
        title: this.copyJson(source.title),
        displayTitle: source.displayTitle,
        required: source.required,
      },
    });

    await this.cloneSectionConfig(
      tx,
      source,
      created.id,
      versionId,
      organizationId,
    );

    return created;
  }

  private async cloneSectionConfig(
    tx: Prisma.TransactionClient,
    source: Prisma.SectionGetPayload<{ include: typeof SECTION_INCLUDES }>,
    sectionId: string,
    versionId: string,
    organizationId: string,
  ) {
    const scope = { sectionId, versionId, organizationId };

    switch (source.type) {
      case SectionType.text: {
        const src = source.linkedText!;
        await tx.sectionText.create({
          data: {
            ...scope,
            body: this.copyJson(src.body),
            wordCount: this.copyJson(src.wordCount),
          },
        });
        break;
      }
      case SectionType.image: {
        const src = source.linkedImage!;
        await tx.sectionImage.create({
          data: {
            ...scope,
            assetId: src.assetId,
            alt: this.copyJson(src.alt),
            caption: this.copyJson(src.caption),
            decorative: src.decorative,
          },
        });
        break;
      }
      case SectionType.video: {
        const src = source.linkedVideo!;
        await tx.sectionVideo.create({
          data: {
            ...scope,
            provider: src.provider,
            externalId: src.externalId,
            externalHash: src.externalHash,
            externalIdByLang: this.copyJson(src.externalIdByLang),
            startSeconds: src.startSeconds,
            endSeconds: src.endSeconds,
            transcript: this.copyJson(src.transcript),
            title: this.copyJson(src.title),
            thumbnailUrl: src.thumbnailUrl,
            durationSeconds: src.durationSeconds,
          },
        });
        break;
      }
      case SectionType.link: {
        const src = source.linkedLink!;
        await tx.sectionLink.create({
          data: {
            ...scope,
            url: src.url,
            urlByLang: this.copyJson(src.urlByLang),
            label: this.copyJson(src.label),
            description: this.copyJson(src.description),
            display: src.display,
            target: src.target,
            ogTitle: this.copyJson(src.ogTitle),
            ogDescription: this.copyJson(src.ogDescription),
            ogSiteName: this.copyJson(src.ogSiteName),
            ogImageAssetId: src.ogImageAssetId,
            fetchedAt: src.fetchedAt,
          },
        });
        break;
      }
      case SectionType.file: {
        const src = source.linkedFile!;
        await tx.sectionFile.create({
          data: {
            ...scope,
            assetId: src.assetId,
            assetIdByLang: this.copyJson(src.assetIdByLang),
            label: this.copyJson(src.label),
            description: this.copyJson(src.description),
            allowDownload: src.allowDownload,
          },
        });
        break;
      }
      case SectionType.upload: {
        const src = source.linkedUpload!;
        await tx.sectionUpload.create({
          data: {
            ...scope,
            instructions: this.copyJson(src.instructions),
            acceptedTypes: src.acceptedTypes,
            maxFiles: src.maxFiles,
            maxSizeMb: src.maxSizeMb,
          },
        });
        break;
      }
      case SectionType.tasklist: {
        const src = source.linkedTaskList!;
        await tx.sectionTaskList.create({ data: { ...scope } });
        for (const item of src.linkedItems) {
          await tx.taskItem.create({
            data: {
              ...scope,
              position: item.position,
              label: this.copyJson(item.label),
              description: this.copyJson(item.description),
              required: item.required,
            },
          });
        }
        break;
      }
      case SectionType.timeline: {
        const src = source.linkedTimeline!;
        await tx.sectionTimeline.create({
          data: { ...scope, orientation: src.orientation },
        });
        for (const item of src.linkedItems) {
          await tx.timelineItem.create({
            data: {
              ...scope,
              position: item.position,
              label: this.copyJson(item.label),
              title: this.copyJson(item.title),
              body: this.copyJson(item.body),
              assetId: item.assetId,
              imageAlt: this.copyJson(item.imageAlt),
            },
          });
        }
        break;
      }
      case SectionType.quiz: {
        const src = source.linkedQuiz!;
        await tx.sectionQuiz.create({
          data: {
            ...scope,
            intro: this.copyJson(src.intro),
            shuffleQuestions: src.shuffleQuestions,
            shuffleOptions: src.shuffleOptions,
          },
        });
        for (const question of src.linkedQuestions) {
          const createdQuestion = await tx.quizQuestion.create({
            data: {
              ...scope,
              position: question.position,
              type: question.type,
              prompt: this.copyJson(question.prompt),
              required: question.required,
              explanation: this.copyJson(question.explanation),
              assetId: question.assetId,
              imageAlt: this.copyJson(question.imageAlt),
            },
          });
          for (const option of question.linkedOptions) {
            await tx.quizQuestionOption.create({
              data: {
                questionId: createdQuestion.id,
                versionId,
                organizationId,
                position: option.position,
                label: this.copyJson(option.label),
                isCorrect: option.isCorrect,
              },
            });
          }
        }
        break;
      }
      case SectionType.carousel: {
        const src = source.linkedCarousel!;
        await tx.sectionCarousel.create({
          data: { ...scope, loop: src.loop },
        });
        for (const slide of src.linkedSlides) {
          await tx.carouselSlide.create({
            data: {
              ...scope,
              position: slide.position,
              assetId: slide.assetId,
              alt: this.copyJson(slide.alt),
              decorative: slide.decorative,
              title: this.copyJson(slide.title),
              body: this.copyJson(slide.body),
            },
          });
        }
        break;
      }
      case SectionType.form: {
        const src = source.linkedForm!;
        await tx.sectionForm.create({
          data: {
            ...scope,
            intro: this.copyJson(src.intro),
            allowEdit: src.allowEdit,
          },
        });
        for (const page of src.linkedPages) {
          const createdPage = await tx.formPage.create({
            data: {
              ...scope,
              position: page.position,
              title: this.copyJson(page.title),
              description: this.copyJson(page.description),
            },
          });
          for (const field of page.linkedFields) {
            const createdField = await tx.formField.create({
              data: {
                pageId: createdPage.id,
                versionId,
                organizationId,
                position: field.position,
                type: field.type,
                label: this.copyJson(field.label),
                help: this.copyJson(field.help),
                required: field.required,
                scaleMin: field.scaleMin,
                scaleMax: field.scaleMax,
                scaleMinLabel:
                  field.scaleMinLabel === null
                    ? Prisma.DbNull
                    : (field.scaleMinLabel as Prisma.InputJsonValue),
                scaleMaxLabel:
                  field.scaleMaxLabel === null
                    ? Prisma.DbNull
                    : (field.scaleMaxLabel as Prisma.InputJsonValue),
                scaleTemplate: field.scaleTemplate,
                numberMin: field.numberMin,
                numberMax: field.numberMax,
              },
            });
            for (const option of field.linkedOptions) {
              await tx.formFieldOption.create({
                data: {
                  fieldId: createdField.id,
                  versionId,
                  organizationId,
                  position: option.position,
                  label: this.copyJson(option.label),
                },
              });
            }
          }
        }
        break;
      }
    }
  }
  async moveSection(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
    sectionId: string,
    dto: MoveSectionDto,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);
    await this.sectionExists(sectionId, draftId, organizationId, contentId);

    const targetContentId = dto.toContentId ?? contentId;
    if (targetContentId !== contentId)
      await this.contentExistsAnywhere(
        targetContentId,
        draftId,
        organizationId,
      );

    try {
      await this.runSerializedMove(async (tx) => {
        await tx.programVersion.update({
          where: { id_organizationId: { id: draftId, organizationId } },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const section = await tx.section.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: sectionId,
              versionId: draftId,
              organizationId,
            },
          },
        });

        if (targetContentId === contentId) {
          const count = await tx.section.count({
            where: { contentId, versionId: draftId, organizationId },
          });
          const toIndex = Math.min(dto.toIndex, count - 1);
          if (toIndex === section.position) return;

          if (toIndex > section.position) {
            await tx.section.updateMany({
              where: {
                contentId,
                versionId: draftId,
                organizationId,
                position: { gt: section.position, lte: toIndex },
              },
              data: { position: { decrement: 1 } },
            });
          } else {
            await tx.section.updateMany({
              where: {
                contentId,
                versionId: draftId,
                organizationId,
                position: { gte: toIndex, lt: section.position },
              },
              data: { position: { increment: 1 } },
            });
          }

          await tx.section.update({
            where: {
              id_versionId_organizationId: {
                id: sectionId,
                versionId: draftId,
                organizationId,
              },
              contentId,
            },
            data: { position: toIndex },
          });
          return;
        }

        const count = await tx.section.count({
          where: {
            contentId: targetContentId,
            versionId: draftId,
            organizationId,
          },
        });
        const toIndex = Math.min(dto.toIndex, count);

        await tx.section.updateMany({
          where: {
            contentId,
            versionId: draftId,
            organizationId,
            position: { gt: section.position },
          },
          data: { position: { decrement: 1 } },
        });
        await tx.section.updateMany({
          where: {
            contentId: targetContentId,
            versionId: draftId,
            organizationId,
            position: { gte: toIndex },
          },
          data: { position: { increment: 1 } },
        });

        await tx.section.update({
          where: {
            id_versionId_organizationId: {
              id: sectionId,
              versionId: draftId,
              organizationId,
            },
            contentId,
          },
          data: { contentId: targetContentId, position: toIndex },
        });
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to move section. (internal error)',
      );
    }
  }

  /**
   * `requireAll` gates whether omitted properties must still satisfy their
   * validators: true on first save of a section's config (nothing persisted
   * yet, so every mandatory field must be present), false on every
   * subsequent save (a JSON-merge-patch: omit a field to keep its persisted
   * value, send it explicitly as `null` to clear it).
   */
  private async validateSectionConfig(
    type: SectionType,
    body: unknown,
    requireAll: boolean,
  ) {
    const dtoClass = SECTION_CONFIG_DTO[type];
    const instance = plainToInstance(dtoClass, body);

    const errors = await validate(instance, {
      whitelist: true,
      forbidNonWhitelisted: true,
      skipMissingProperties: !requireAll,
    });
    if (errors.length)
      throw new UnprocessableEntityException(
        errors.flatMap((error) => Object.values(error.constraints ?? {})),
      );

    return instance;
  }

  private patchTranslation(value?: Nullable<Translation>) {
    if (value === undefined) return undefined;
    if (value === null) return Prisma.JsonNull;
    return TranslationUtils.buildTranslation(value);
  }

  private async sectionConfigRowExists(
    client: Prisma.TransactionClient,
    section: Section,
    organizationId: string,
  ): Promise<boolean> {
    const scope = {
      sectionId_versionId_organizationId: {
        sectionId: section.id,
        versionId: section.versionId,
        organizationId,
      },
    };
    const select = { sectionId: true } as const;

    switch (section.type) {
      case SectionType.text:
        return !!(await client.sectionText.findUnique({
          where: scope,
          select,
        }));
      case SectionType.image:
        return !!(await client.sectionImage.findUnique({
          where: scope,
          select,
        }));
      case SectionType.video:
        return !!(await client.sectionVideo.findUnique({
          where: scope,
          select,
        }));
      case SectionType.link:
        return !!(await client.sectionLink.findUnique({
          where: scope,
          select,
        }));
      case SectionType.file:
        return !!(await client.sectionFile.findUnique({
          where: scope,
          select,
        }));
      case SectionType.upload:
        return !!(await client.sectionUpload.findUnique({
          where: scope,
          select,
        }));
      case SectionType.timeline:
        return !!(await client.sectionTimeline.findUnique({
          where: scope,
          select,
        }));
      case SectionType.tasklist:
        return !!(await client.sectionTaskList.findUnique({
          where: scope,
          select,
        }));
      case SectionType.quiz:
        return !!(await client.sectionQuiz.findUnique({
          where: scope,
          select,
        }));
      case SectionType.form:
        return !!(await client.sectionForm.findUnique({
          where: scope,
          select,
        }));
      case SectionType.carousel:
        return !!(await client.sectionCarousel.findUnique({
          where: scope,
          select,
        }));
    }
  }

  async updateSectionConfig(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string,
    sectionId: string,
    body: Record<string, unknown>,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    await this.contentExists(contentId, draftId, organizationId, stageId);
    const section = await this.sectionExists(
      sectionId,
      draftId,
      organizationId,
      contentId,
    );

    const exists = await this.sectionConfigRowExists(
      this.db,
      section,
      organizationId,
    );
    const config = await this.validateSectionConfig(
      section.type,
      body,
      !exists,
    );

    try {
      const updated = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        await this.upsertSectionConfig(tx, section, organizationId, config);

        return tx.section.findUniqueOrThrow({
          where: {
            id_versionId_organizationId: {
              id: sectionId,
              versionId: draftId,
              organizationId,
            },
          },
          include: SECTION_INCLUDES,
        });
      });

      return new ApiResponse(new SectionEntity(updated));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update section config. (internal error)',
      );
    }
  }

  private computeWordCount(body: Translation): Translated<number> {
    return Object.fromEntries(
      Object.entries(body).map(([lang, value]) => [
        lang,
        typeof value === 'string'
          ? value.trim().split(/\s+/).filter(Boolean).length
          : 0,
      ]),
    ) as Translated<number>;
  }

  private async upsertSectionConfig(
    tx: Prisma.TransactionClient,
    section: Section,
    organizationId: string,
    config: object,
  ) {
    const { id: sectionId, versionId } = section;
    const scope = { sectionId, versionId, organizationId };

    switch (section.type) {
      case SectionType.text: {
        const dto = config as UpdateSectionTextConfigDto;
        if (dto.body === undefined) return;
        const translatedBody = TranslationUtils.buildTranslation(dto.body);
        const data = {
          body: translatedBody,
          wordCount: this.computeWordCount(translatedBody),
        };
        await tx.sectionText.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: { ...scope, ...data },
          update: data,
        });
        return;
      }
      case SectionType.image: {
        const dto = config as UpdateSectionImageConfigDto;
        const data = {
          assetId: dto.assetId,
          alt: this.patchTranslation(dto.alt),
          caption: this.patchTranslation(dto.caption),
          decorative: dto.decorative,
        };
        await tx.sectionImage.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: { ...scope, ...data },
          update: data,
        });
        return;
      }
      case SectionType.video: {
        const dto = config as UpdateSectionVideoConfigDto;
        const data = {
          provider: dto.provider,
          externalId: dto.externalId,
          externalHash: dto.externalHash,
          externalIdByLang: this.patchTranslation(dto.externalIdByLang),
          startSeconds: dto.startSeconds,
          endSeconds: dto.endSeconds,
          transcript: this.patchTranslation(dto.transcript),
          title: this.patchTranslation(dto.title),
        };
        await tx.sectionVideo.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: { ...scope, ...data },
          update: data,
        });
        return;
      }
      case SectionType.link: {
        const dto = config as UpdateSectionLinkConfigDto;
        const data = {
          url: dto.url,
          urlByLang: this.patchTranslation(dto.urlByLang),
          label: this.patchTranslation(dto.label),
          description: this.patchTranslation(dto.description),
          display: dto.display,
          target: dto.target,
        };
        await tx.sectionLink.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: { ...scope, ...data, url: data.url ?? '' },
          update: data,
        });
        return;
      }
      case SectionType.file: {
        const dto = config as UpdateSectionFileConfigDto;
        const data = {
          assetId: dto.assetId,
          assetIdByLang: this.patchTranslation(dto.assetIdByLang),
          label: this.patchTranslation(dto.label),
          description: this.patchTranslation(dto.description),
          allowDownload: dto.allowDownload,
        };
        await tx.sectionFile.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: { ...scope, ...data },
          update: data,
        });
        return;
      }
      case SectionType.upload: {
        const dto = config as UpdateSectionUploadConfigDto;
        const data = {
          instructions: this.patchTranslation(dto.instructions),
          acceptedTypes: dto.acceptedTypes,
          maxFiles: dto.maxFiles,
          maxSizeMb: dto.maxSizeMb,
        };
        await tx.sectionUpload.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: { ...scope, ...data },
          update: data,
        });
        return;
      }
      case SectionType.timeline: {
        const dto = config as UpdateSectionTimelineConfigDto;
        await tx.sectionTimeline.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: { ...scope, orientation: dto.orientation },
          update: { orientation: dto.orientation },
        });

        if (dto.items !== undefined) {
          const existing = await tx.timelineItem.findMany({
            where: scope,
            select: { lineageId: true },
          });
          const { existingSet, removed } = this.diffLineageIds(
            existing.map((item) => item.lineageId),
            dto.items,
          );
          if (removed.length)
            await tx.timelineItem.deleteMany({
              where: { ...scope, lineageId: { in: removed } },
            });

          for (const [position, item] of dto.items.entries()) {
            const data = {
              position,
              label: TranslationUtils.buildTranslation(item.label),
              title: TranslationUtils.buildTranslation(item.title),
              body: item.body
                ? TranslationUtils.buildTranslation(item.body)
                : Prisma.JsonNull,
              assetId: item.assetId ?? null,
              imageAlt: item.imageAlt
                ? TranslationUtils.buildTranslation(item.imageAlt)
                : Prisma.JsonNull,
            };

            if (item.lineageId && existingSet.has(item.lineageId)) {
              await tx.timelineItem.update({
                where: {
                  versionId_lineageId: {
                    versionId,
                    lineageId: item.lineageId,
                  },
                  sectionId,
                  organizationId,
                },
                data,
              });
            } else {
              await tx.timelineItem.create({ data: { ...scope, ...data } });
            }
          }
        }
        return;
      }
      case SectionType.tasklist: {
        const dto = config as UpdateSectionTaskListConfigDto;
        await tx.sectionTaskList.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: scope,
          update: {},
        });

        if (dto.tasks !== undefined) {
          const existing = await tx.taskItem.findMany({
            where: scope,
            select: { lineageId: true },
          });
          const { existingSet, removed } = this.diffLineageIds(
            existing.map((item) => item.lineageId),
            dto.tasks,
          );
          if (removed.length)
            await tx.taskItem.deleteMany({
              where: { ...scope, lineageId: { in: removed } },
            });

          for (const [position, item] of dto.tasks.entries()) {
            const data = {
              position,
              label: TranslationUtils.buildTranslation(item.label),
              description: item.description
                ? TranslationUtils.buildTranslation(item.description)
                : Prisma.JsonNull,
              required: item.required,
            };

            if (item.lineageId && existingSet.has(item.lineageId)) {
              await tx.taskItem.update({
                where: {
                  versionId_lineageId: {
                    versionId,
                    lineageId: item.lineageId,
                  },
                  sectionId,
                  organizationId,
                },
                data,
              });
            } else {
              await tx.taskItem.create({ data: { ...scope, ...data } });
            }
          }
        }
        return;
      }
      case SectionType.quiz: {
        const dto = config as UpdateSectionQuizConfigDto;
        await tx.sectionQuiz.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: {
            ...scope,
            intro: this.patchTranslation(dto.intro),
            shuffleQuestions: dto.shuffleQuestions,
            shuffleOptions: dto.shuffleOptions,
          },
          update: {
            intro: this.patchTranslation(dto.intro),
            shuffleQuestions: dto.shuffleQuestions,
            shuffleOptions: dto.shuffleOptions,
          },
        });

        if (dto.questions !== undefined) {
          const existingQuestions = await tx.quizQuestion.findMany({
            where: scope,
            select: { lineageId: true },
          });
          const {
            existingSet: existingQuestionLineageIds,
            removed: removedQuestions,
          } = this.diffLineageIds(
            existingQuestions.map((question) => question.lineageId),
            dto.questions,
          );
          if (removedQuestions.length)
            await tx.quizQuestion.deleteMany({
              where: { ...scope, lineageId: { in: removedQuestions } },
            });

          for (const [position, question] of dto.questions.entries()) {
            const isExistingQuestion =
              !!question.lineageId &&
              existingQuestionLineageIds.has(question.lineageId);

            const questionData = {
              position,
              type: question.type,
              prompt: question.prompt
                ? TranslationUtils.buildTranslation(question.prompt)
                : undefined,
              required: question.required,
              explanation: question.explanation
                ? TranslationUtils.buildTranslation(question.explanation)
                : Prisma.JsonNull,
              assetId: question.assetId ?? null,
              imageAlt: question.imageAlt
                ? TranslationUtils.buildTranslation(question.imageAlt)
                : Prisma.JsonNull,
            };

            let questionRow;
            if (isExistingQuestion) {
              questionRow = await tx.quizQuestion.update({
                where: {
                  versionId_lineageId: {
                    versionId,
                    lineageId: question.lineageId!,
                  },
                  sectionId,
                  organizationId,
                },
                data: questionData,
              });
            } else {
              if (!question.type || !question.prompt)
                throw new UnprocessableEntityException(
                  'A new quiz question requires a type and a prompt.',
                );

              questionRow = await tx.quizQuestion.create({
                data: {
                  ...scope,
                  ...questionData,
                  type: question.type,
                  prompt: TranslationUtils.buildTranslation(question.prompt),
                },
              });
            }

            if (question.options === undefined) continue;

            const existingOptions = await tx.quizQuestionOption.findMany({
              where: { questionId: questionRow.id, versionId, organizationId },
              select: { lineageId: true },
            });
            const {
              existingSet: existingOptionLineageIds,
              removed: removedOptions,
            } = this.diffLineageIds(
              existingOptions.map((option) => option.lineageId),
              question.options,
            );
            if (removedOptions.length)
              await tx.quizQuestionOption.deleteMany({
                where: {
                  questionId: questionRow.id,
                  versionId,
                  organizationId,
                  lineageId: { in: removedOptions },
                },
              });

            for (const [optionPosition, option] of question.options.entries()) {
              const optionData = {
                position: optionPosition,
                label: TranslationUtils.buildTranslation(option.label),
                isCorrect: option.isCorrect,
              };

              if (
                option.lineageId &&
                existingOptionLineageIds.has(option.lineageId)
              ) {
                await tx.quizQuestionOption.update({
                  where: {
                    versionId_lineageId: {
                      versionId,
                      lineageId: option.lineageId,
                    },
                    questionId: questionRow.id,
                    organizationId,
                  },
                  data: optionData,
                });
              } else {
                await tx.quizQuestionOption.create({
                  data: {
                    questionId: questionRow.id,
                    versionId,
                    organizationId,
                    ...optionData,
                  },
                });
              }
            }
          }
        }
        return;
      }
      case SectionType.form: {
        const dto = config as UpdateSectionFormConfigDto;
        await tx.sectionForm.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: {
            ...scope,
            intro: this.patchTranslation(dto.intro),
            allowEdit: dto.allowEdit,
          },
          update: {
            intro: this.patchTranslation(dto.intro),
            allowEdit: dto.allowEdit,
          },
        });

        if (dto.pages !== undefined) {
          const existingPages = await tx.formPage.findMany({
            where: scope,
            select: { lineageId: true },
          });
          const { existingSet: existingPageLineageIds, removed: removedPages } =
            this.diffLineageIds(
              existingPages.map((page) => page.lineageId),
              dto.pages,
            );
          if (removedPages.length)
            await tx.formPage.deleteMany({
              where: { ...scope, lineageId: { in: removedPages } },
            });

          for (const [pagePosition, page] of dto.pages.entries()) {
            const pageData = {
              position: pagePosition,
              title: page.title
                ? TranslationUtils.buildTranslation(page.title)
                : Prisma.JsonNull,
              description: page.description
                ? TranslationUtils.buildTranslation(page.description)
                : Prisma.JsonNull,
            };

            const pageRow =
              page.lineageId && existingPageLineageIds.has(page.lineageId)
                ? await tx.formPage.update({
                    where: {
                      versionId_lineageId: {
                        versionId,
                        lineageId: page.lineageId,
                      },
                      sectionId,
                      organizationId,
                    },
                    data: pageData,
                  })
                : await tx.formPage.create({ data: { ...scope, ...pageData } });

            const existingFields = await tx.formField.findMany({
              where: { pageId: pageRow.id, versionId, organizationId },
              select: { lineageId: true },
            });
            const {
              existingSet: existingFieldLineageIds,
              removed: removedFields,
            } = this.diffLineageIds(
              existingFields.map((field) => field.lineageId),
              page.fields,
            );
            if (removedFields.length)
              await tx.formField.deleteMany({
                where: {
                  pageId: pageRow.id,
                  versionId,
                  organizationId,
                  lineageId: { in: removedFields },
                },
              });

            for (const [fieldPosition, field] of page.fields.entries()) {
              const fieldData = {
                position: fieldPosition,
                type: field.type,
                label: TranslationUtils.buildTranslation(field.label),
                help: field.help
                  ? TranslationUtils.buildTranslation(field.help)
                  : Prisma.JsonNull,
                required: field.required,
                scaleMin: field.scaleMin ?? null,
                scaleMax: field.scaleMax ?? null,
                // `Prisma.DbNull` (true SQL NULL), not `Prisma.JsonNull` (a
                // stored JSON "null" value) — chk_form_fields_scale_only_for_scale
                // counts these via num_nonnulls(), which only a real SQL NULL satisfies
                scaleMinLabel: field.scaleMinLabel
                  ? TranslationUtils.buildTranslation(field.scaleMinLabel)
                  : Prisma.DbNull,
                scaleMaxLabel: field.scaleMaxLabel
                  ? TranslationUtils.buildTranslation(field.scaleMaxLabel)
                  : Prisma.DbNull,
                scaleTemplate: field.scaleTemplate ?? null,
                numberMin: field.numberMin ?? null,
                numberMax: field.numberMax ?? null,
              };

              const fieldRow =
                field.lineageId && existingFieldLineageIds.has(field.lineageId)
                  ? await tx.formField.update({
                      where: {
                        versionId_lineageId: {
                          versionId,
                          lineageId: field.lineageId,
                        },
                        pageId: pageRow.id,
                        organizationId,
                      },
                      data: fieldData,
                    })
                  : await tx.formField.create({
                      data: {
                        pageId: pageRow.id,
                        versionId,
                        organizationId,
                        ...fieldData,
                      },
                    });

              const existingOptions = await tx.formFieldOption.findMany({
                where: { fieldId: fieldRow.id, versionId, organizationId },
                select: { lineageId: true },
              });
              const {
                existingSet: existingOptionLineageIds,
                removed: removedOptions,
              } = this.diffLineageIds(
                existingOptions.map((option) => option.lineageId),
                field.options,
              );
              if (removedOptions.length)
                await tx.formFieldOption.deleteMany({
                  where: {
                    fieldId: fieldRow.id,
                    versionId,
                    organizationId,
                    lineageId: { in: removedOptions },
                  },
                });

              for (const [optionPosition, option] of field.options.entries()) {
                const optionData = {
                  position: optionPosition,
                  label: TranslationUtils.buildTranslation(option.label),
                };

                if (
                  option.lineageId &&
                  existingOptionLineageIds.has(option.lineageId)
                ) {
                  await tx.formFieldOption.update({
                    where: {
                      versionId_lineageId: {
                        versionId,
                        lineageId: option.lineageId,
                      },
                      fieldId: fieldRow.id,
                      organizationId,
                    },
                    data: optionData,
                  });
                } else {
                  await tx.formFieldOption.create({
                    data: {
                      fieldId: fieldRow.id,
                      versionId,
                      organizationId,
                      ...optionData,
                    },
                  });
                }
              }
            }
          }
        }
        return;
      }
      case SectionType.carousel: {
        const dto = config as UpdateSectionCarouselConfigDto;
        await tx.sectionCarousel.upsert({
          where: { sectionId_versionId_organizationId: scope },
          create: { ...scope, loop: dto.loop },
          update: { loop: dto.loop },
        });

        if (dto.slides !== undefined) {
          const existing = await tx.carouselSlide.findMany({
            where: scope,
            select: { lineageId: true },
          });
          const { existingSet, removed } = this.diffLineageIds(
            existing.map((slide) => slide.lineageId),
            dto.slides,
          );
          if (removed.length)
            await tx.carouselSlide.deleteMany({
              where: { ...scope, lineageId: { in: removed } },
            });

          for (const [position, slide] of dto.slides.entries()) {
            const data = {
              position,
              assetId: slide.assetId ?? null,
              alt: slide.alt
                ? TranslationUtils.buildTranslation(slide.alt)
                : Prisma.JsonNull,
              decorative: slide.decorative,
              title: slide.title
                ? TranslationUtils.buildTranslation(slide.title)
                : Prisma.JsonNull,
              body: slide.body
                ? TranslationUtils.buildTranslation(slide.body)
                : Prisma.JsonNull,
            };

            if (slide.lineageId && existingSet.has(slide.lineageId)) {
              await tx.carouselSlide.update({
                where: {
                  versionId_lineageId: {
                    versionId,
                    lineageId: slide.lineageId,
                  },
                  sectionId,
                  organizationId,
                },
                data,
              });
            } else {
              await tx.carouselSlide.create({ data: { ...scope, ...data } });
            }
          }
        }
        return;
      }
    }
  }

  private diffLineageIds(
    existingLineageIds: List<string>,
    incoming: List<{ lineageId?: string }>,
  ): { existingSet: Set<string>; removed: string[] } {
    const existingSet = new Set(existingLineageIds);
    const incomingSet = new Set(
      incoming.flatMap((item) => (item.lineageId ? [item.lineageId] : [])),
    );
    const removed = [...existingSet].filter(
      (lineageId) => !incomingSet.has(lineageId),
    );
    return { existingSet, removed };
  }

  // unlock conditions
  async createCondition(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string | null,
    dto: CreateConditionDto,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    if (contentId)
      await this.contentExists(contentId, draftId, organizationId, stageId);

    if (dto.type === UnlockConditionType.completion) {
      if (!!dto.requiredContentId === !!dto.requiredStageId)
        throw new BadRequestException(
          'Exactly one of requiredContentId or requiredStageId must be set.',
        );

      if (dto.requiredContentId)
        await this.contentExistsAnywhere(
          dto.requiredContentId,
          draftId,
          organizationId,
        );
      if (dto.requiredStageId)
        await this.stageExists(dto.requiredStageId, draftId, organizationId);

      const targetNode = contentId ? `content:${contentId}` : `stage:${stageId}`;
      const requiredNode = dto.requiredContentId
        ? `content:${dto.requiredContentId}`
        : `stage:${dto.requiredStageId}`;

      const completions = await this.db.unlockCondition.findMany({
        where: {
          versionId: draftId,
          organizationId,
          type: UnlockConditionType.completion,
        },
        select: {
          contentId: true,
          stageId: true,
          requiredContentId: true,
          requiredStageId: true,
        },
      });

      if (this.wouldCreateCycle(completions, targetNode, requiredNode))
        throw new ConflictException(
          'This would create a circular dependency between contents/stages.',
        );
    }

    if (dto.type === UnlockConditionType.relativeDays) {
      const existing = await this.db.unlockCondition.findFirst({
        where: {
          versionId: draftId,
          organizationId,
          type: UnlockConditionType.relativeDays,
          ...(contentId ? { contentId } : { stageId }),
        },
      });
      if (existing)
        throw new ConflictException(
          'Only one relative-days condition is allowed per target.',
        );
    }

    try {
      const condition = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        const created = await tx.unlockCondition.create({
          data: {
            versionId: draftId,
            organizationId,
            contentId: contentId ?? null,
            stageId: contentId ? null : stageId,
            type: dto.type,
            days: dto.type === UnlockConditionType.relativeDays ? dto.days! : null,
            requiredContentId: dto.requiredContentId ?? null,
            requiredStageId: dto.requiredStageId ?? null,
          },
        });

        return tx.unlockCondition.findUniqueOrThrow({
          where: { id: created.id },
          include: UNLOCK_CONDITIONS_INCLUDES,
        });
      });

      return new ApiResponse(new UnlockConditionEntity(condition));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to create condition. (internal error)',
      );
    }
  }

  async updateCondition(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string | null,
    conditionId: string,
    dto: UpdateConditionDto,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    if (contentId)
      await this.contentExists(contentId, draftId, organizationId, stageId);

    const existing = await this.db.unlockCondition.findUnique({
      where: {
        id: conditionId,
        versionId: draftId,
        organizationId,
        ...(contentId ? { contentId } : { stageId }),
      },
    });
    if (!existing) throw new NotFoundException('Condition not found.');

    if (existing.type === UnlockConditionType.completion) {
      if (dto.requiredContentId && dto.requiredStageId)
        throw new BadRequestException(
          'Only one of requiredContentId or requiredStageId can be set.',
        );

      if (dto.requiredContentId)
        await this.contentExistsAnywhere(
          dto.requiredContentId,
          draftId,
          organizationId,
        );
      if (dto.requiredStageId)
        await this.stageExists(dto.requiredStageId, draftId, organizationId);

      if (dto.requiredContentId || dto.requiredStageId) {
        const targetNode = contentId
          ? `content:${contentId}`
          : `stage:${stageId}`;
        const requiredNode = dto.requiredContentId
          ? `content:${dto.requiredContentId}`
          : `stage:${dto.requiredStageId}`;

        const completions = await this.db.unlockCondition.findMany({
          where: {
            versionId: draftId,
            organizationId,
            type: UnlockConditionType.completion,
            id: { not: conditionId },
          },
          select: {
            contentId: true,
            stageId: true,
            requiredContentId: true,
            requiredStageId: true,
          },
        });

        if (this.wouldCreateCycle(completions, targetNode, requiredNode))
          throw new ConflictException(
            'This would create a circular dependency between contents/stages.',
          );
      }
    }

    try {
      const condition = await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        await tx.unlockCondition.update({
          where: { id: conditionId },
          data:
            existing.type === UnlockConditionType.relativeDays
              ? { days: dto.days }
              : {
                  requiredContentId: dto.requiredContentId ?? null,
                  requiredStageId: dto.requiredStageId ?? null,
                },
        });

        return tx.unlockCondition.findUniqueOrThrow({
          where: { id: conditionId },
          include: UNLOCK_CONDITIONS_INCLUDES,
        });
      });

      return new ApiResponse(new UnlockConditionEntity(condition));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update condition. (internal error)',
      );
    }
  }

  async deleteCondition(
    userId: string,
    organizationId: string,
    programId: string,
    stageId: string,
    contentId: string | null,
    conditionId: string,
  ) {
    const program = await this.exists(organizationId, programId);
    const draftId = program.draftVersionId;
    if (!draftId)
      throw new UnprocessableEntityException(
        'No draft version for this program.',
      );

    await this.stageExists(stageId, draftId, organizationId);
    if (contentId)
      await this.contentExists(contentId, draftId, organizationId, stageId);

    try {
      await this.db.$transaction(async (tx) => {
        await tx.programVersion.update({
          where: {
            id_organizationId: {
              id: draftId,
              organizationId,
            },
          },
          data: { lastEditedById: userId },
          select: { id: true },
        });

        await tx.unlockCondition.delete({
          where: {
            id: conditionId,
            versionId: draftId,
            organizationId,
            ...(contentId ? { contentId } : { stageId }),
          },
        });
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to delete condition. (internal error)',
      );
    }
  }

  /** Whether adding an edge `targetNode -> requiredNode` (meaning
   * `targetNode` depends on `requiredNode`'s completion) would close a
   * cycle, given the existing completion-condition dependency graph. */
  private wouldCreateCycle(
    completions: Array<{
      contentId: string | null;
      stageId: string | null;
      requiredContentId: string | null;
      requiredStageId: string | null;
    }>,
    targetNode: string,
    requiredNode: string,
  ): boolean {
    if (targetNode === requiredNode) return true;

    const edges = new Map<string, string[]>();
    for (const c of completions) {
      const node = c.contentId ? `content:${c.contentId}` : `stage:${c.stageId}`;
      const dep = c.requiredContentId
        ? `content:${c.requiredContentId}`
        : `stage:${c.requiredStageId}`;
      if (!edges.has(node)) edges.set(node, []);
      edges.get(node)!.push(dep);
    }

    const visited = new Set<string>();
    const stack = [requiredNode];
    while (stack.length) {
      const current = stack.pop()!;
      if (current === targetNode) return true;
      if (visited.has(current)) continue;
      visited.add(current);
      for (const dep of edges.get(current) ?? []) stack.push(dep);
    }
    return false;
  }
}
