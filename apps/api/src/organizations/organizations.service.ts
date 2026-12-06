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

  private async aliasExists(alias: string): Promise<boolean> {
    return !!(await this.db.organization.findUnique({ where: { alias } }));
  }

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
  async checkAliasAvailability(alias: string) {
    alias = alias.trim().toLowerCase();

    if (!ALIAS_REGEX.test(alias)) return { ok: false, reason: 'invalid' };
    if (isForbiddenAlias(alias)) return { ok: false, reason: 'reserved' };
    if (await this.aliasExists(alias))
      return { ok: false, reason: 'unavailable' };
    return { ok: true };
  }
}
