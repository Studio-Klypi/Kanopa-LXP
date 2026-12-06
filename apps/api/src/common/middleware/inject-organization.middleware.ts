import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { DatabaseService } from '../database/database.service';
import { OrganizationEntity } from '../entities/organization/organization.entity';
import { ORGANIZATION_INCLUDES } from '../constants/organization/organisation.constants';
import {
  OrganizationMembershipStatus,
  OrganizationStatus,
} from '@prisma/client';

@Injectable()
export class InjectOrganizationMiddleware implements NestMiddleware {
  constructor(private readonly db: DatabaseService) {}

  async use(req: Request, _: Response, next: NextFunction) {
    req.ctx = req.ctx ?? {
      user: null,
      device: null,
      session: null,
      organization: null,
      role: null,
    };
    if (!req.ctx.user) return next();

    const alias = req.headers['x-organization'] as string | undefined;
    if (!alias) return next();

    const membership = await this.db.organizationMembership.findFirst({
      where: {
        status: OrganizationMembershipStatus.active,
        userId: req.ctx.user.id,
        relOrganization: {
          alias,
          status: {
            in: [OrganizationStatus.active, OrganizationStatus.readOnly],
          },
        },
      },
      include: {
        relOrganization: {
          include: {
            ...ORGANIZATION_INCLUDES,
          },
        },
      },
    });
    if (!membership?.relOrganization) return next();
    req.ctx.organization = new OrganizationEntity(membership.relOrganization);
    req.ctx.role = membership.role;
    next();
  }
}
