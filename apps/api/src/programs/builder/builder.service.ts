import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../common/database/database.service';
import { PROGRAM_DETAILS_INCLUDES } from '../../common/constants/program/program.constants';
import { ApiResponse } from '@kanopa/types';
import { ProgramEntity } from '../../common/entities/program/program.entities';
import { Prisma } from '@prisma/client';

@Injectable()
export class BuilderService {
  private readonly logger = new Logger(BuilderService.name);

  constructor(private readonly db: DatabaseService) {}

  private async exists(
    organizationId: string,
    programId: string,
  ): Promise<boolean> {
    return !!(await this.db.program.findUnique({
      where: {
        id_organizationId: {
          id: programId,
          organizationId,
        },
      },
    }));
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
}
