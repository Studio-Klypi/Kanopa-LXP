import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../common/database/database.service';
import { OrganizationStatus, Prisma } from '@prisma/client';
import { ApiResponse } from '@kanopa/types';
import { OrganizationBrandingEntity } from '../common/entities/organization/organization.entity';

@Injectable()
export class OrganizationsService {
  private readonly logger = new Logger(OrganizationsService.name);

  constructor(private readonly db: DatabaseService) {}

  async getPublic(alias: string) {
    try {
      const organization = await this.db.organization.findUniqueOrThrow({
        where: {
          alias,
          status: {
            in: [OrganizationStatus.active, OrganizationStatus.readOnly],
          },
        },
      });

      return new ApiResponse(new OrganizationBrandingEntity(organization));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025')
          throw new NotFoundException('Organization not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to recover organization. (internal error)',
      );
    }
  }

  async create() {}
}
