import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../common/database/database.service';
import {
  AssetPurpose,
  OrganizationRole,
  OrganizationStatus,
  Prisma,
} from '@prisma/client';
import { ALIAS_REGEX, ApiResponse, isForbiddenAlias } from '@kanopa/types';
import {
  OrganizationBrandingEntity,
  OrganizationEntity,
} from '../common/entities/organization/organization.entity';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { ORGANIZATION_INCLUDES } from '../common/constants/organization/organisation.constants';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { UpdateOrganizationLogoDto } from './dto/update-organization-logo.dto';

@Injectable()
export class OrganizationsService {
  private readonly logger = new Logger(OrganizationsService.name);

  constructor(private readonly db: DatabaseService) {}

  private async aliasExists(alias: string): Promise<boolean> {
    return !!(await this.db.organization.findUnique({ where: { alias } }));
  }
  private async planExists(id: string): Promise<boolean> {
    return !!(await this.db.plan.findUnique({ where: { id, public: true } }));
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

  async checkAliasAvailability(alias: string) {
    alias = alias.trim().toLowerCase();

    if (!ALIAS_REGEX.test(alias)) return { ok: false, reason: 'invalid' };
    if (isForbiddenAlias(alias)) return { ok: false, reason: 'reserved' };
    if (await this.aliasExists(alias))
      return { ok: false, reason: 'unavailable' };
    return { ok: true };
  }

  async create(userId: string, dto: CreateOrganizationDto) {
    const availability = await this.checkAliasAvailability(dto.alias);
    if (!availability.ok)
      throw new BadRequestException(
        `Alias couldn't be used (${availability.reason}).`,
      );

    if (!(await this.planExists(dto.planId)))
      throw new NotFoundException('Plan not found.');

    try {
      const organization = await this.db.organization.create({
        data: {
          ...dto,
          linkedMemberships: {
            create: {
              userId,
              role: OrganizationRole.admin,
            },
          },
          relStorage: {
            create: {},
          },
        },
        include: {
          ...ORGANIZATION_INCLUDES,
        },
      });

      return new ApiResponse(new OrganizationEntity(organization));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2002')
          throw new BadRequestException(
            `Alias couldn't be used (unavailable).`,
          );
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to create organization. (internal error)',
      );
    }
  }

  async update(
    userId: string,
    organizationId: string,
    dto: UpdateOrganizationDto,
  ) {
    try {
      const old = await this.db.organization.findUniqueOrThrow({
        where: {
          id: organizationId,
          linkedMemberships: {
            some: {
              userId,
              role: OrganizationRole.admin,
            },
          },
        },
      });
      if (dto.alias !== old.alias)
        if (await this.aliasExists(dto.alias))
          throw new ConflictException('Alias is already taken.');

      const organization = await this.db.organization.update({
        where: {
          id: old.id,
          linkedMemberships: {
            some: {
              userId,
              role: OrganizationRole.admin,
            },
          },
        },
        data: {
          ...dto,
        },
        include: {
          ...ORGANIZATION_INCLUDES,
        },
      });

      return new ApiResponse(new OrganizationEntity(organization));
    } catch (e) {
      if (e instanceof ConflictException) throw e;
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025')
          throw new NotFoundException('Organization not found.');
        if (e.code === 'P2002')
          throw new ConflictException('Alias is already taken.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update organization. (internal error)',
      );
    }
  }

  async updateLogo(
    userId: string,
    organizationId: string,
    dto: UpdateOrganizationLogoDto,
  ) {
    if (dto.logoAssetId) {
      const asset = await this.db.asset.findFirst({
        where: {
          id: dto.logoAssetId,
          organizationId,
          purpose: AssetPurpose.orgBranding,
          deletedAt: null,
        },
      });
      if (!asset) throw new ForbiddenException('Invalid logo asset.');
    }

    try {
      const organization = await this.db.organization.update({
        where: {
          id: organizationId,
          linkedMemberships: {
            some: {
              userId,
              role: OrganizationRole.admin,
            },
          },
        },
        data: {
          logoAssetId: dto.logoAssetId ?? null,
        },
        include: {
          ...ORGANIZATION_INCLUDES,
        },
      });

      return new ApiResponse(new OrganizationEntity(organization));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025')
          throw new NotFoundException('Organization not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update organization logo. (internal error)',
      );
    }
  }
}
