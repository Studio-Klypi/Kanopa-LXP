import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DatabaseService } from '../../common/database/database.service';
import {
  CONTENT_INCLUDES,
  PROGRAM_DETAILS_INCLUDES,
  STAGE_INCLUDES,
} from '../../common/constants/program/program.constants';
import { ApiResponse, TranslationUtils } from '@kanopa/types';
import {
  ContentEntity,
  ProgramEntity,
  StageEntity,
} from '../../common/entities/program/program.entities';
import { Content, Prisma, Program, Stage } from '@prisma/client';
import { CreateStageDto } from './dto/stage/create-stage.dto';
import { UpdateStageDto } from './dto/stage/update-stage.dto';
import { CreateContentDto } from './dto/content/create-content.dto';
import { UpdateContentDto } from './dto/content/update-content.dto';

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
  async deleteStage() {}
  async updateStagePositions() {}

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
  async deleteContent() {}
  async updateContentsPositions() {}
}
