import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { List } from '@kanopa/types';
import type { Request } from 'express';
import { OrganizationRole } from '@prisma/client';

@Injectable()
export class RoleGuard implements CanActivate {
  roles: List<OrganizationRole> = [];

  constructor(...roles: List<OrganizationRole>) {
    this.roles = roles;
  }

  static for(...roles: List<OrganizationRole>) {
    return new RoleGuard(...roles);
  }

  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Request>();
    const { user, organization } = req.ctx;
    if (!user || !organization) return false;

    const role = user.organizations.find((o) => o.id === organization.id)?.role;
    if (!role) return false;

    return this.roles.includes(role) || role === OrganizationRole.admin;
  }
}
