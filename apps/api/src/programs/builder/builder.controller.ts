import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { BuilderService } from './builder.service';
import { AppGuard } from '../../common/guards/app.guard';
import { App } from '@kanopa/types';
import { AuthGuard } from '../../common/guards/auth.guard';
import { ActiveOrganizationGuard } from '../../common/guards/organization/active-organization.guard';
import { RoleGuard } from '../../common/guards/role.guard';
import { OrganizationRole } from '@prisma/client';
import { ApiNotFoundResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ActiveOrganization } from '../../common/decorators/active-organization.decorator';
import { OrganizationEntity } from '../../common/entities/organization/organization.entity';

@ApiTags('Program/Builder')
@Controller('builder')
export class BuilderController {
  constructor(private readonly builderService: BuilderService) {}

  @Get(':programId')
  @UseGuards(
    AppGuard.for(App.Builder),
    AuthGuard,
    ActiveOrganizationGuard,
    RoleGuard.for(OrganizationRole.creator),
  )
  @ApiOperation({ summary: 'Get program details' })
  @ApiNotFoundResponse({ description: 'Program not found.' })
  async get(
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') id: string,
  ) {
    return this.builderService.get(organization.id, id);
  }
}
