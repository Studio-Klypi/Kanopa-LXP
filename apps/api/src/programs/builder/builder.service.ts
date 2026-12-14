import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DatabaseService } from '../../common/database/database.service';
import {
  PROGRAM_DETAILS_INCLUDES,
  STAGE_INCLUDES,
} from '../../common/constants/program/program.constants';
import { ApiResponse, TranslationUtils } from '@kanopa/types';
import {
  ProgramEntity,
  StageEntity,
} from '../../common/entities/program/program.entities';
import { Prisma, Program, Stage } from '@prisma/client';
import { CreateStageDto } from './dto/stage/create-stage.dto';
import { UpdateStageDto } from './dto/stage/update-stage.dto';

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
}
