import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { ActiveOrganizationGuard } from '../common/guards/organization/active-organization.guard';
import { ActiveOrganization } from '../common/decorators/active-organization.decorator';
import { OrganizationEntity } from '../common/entities/organization/organization.entity';
import { ApiResponse, App } from '@kanopa/types';
import { ApiOperation } from '@nestjs/swagger';
import { AppGuard } from '../common/guards/app.guard';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get('public/:alias')
  @UseGuards(AppGuard.for(App.Auth, App.Shop, App.Invitation))
  @ApiOperation({ summary: 'Get organization public details' })
  async getPublicOrganization(@Param('alias') alias: string) {
    return this.organizationsService.getPublic(alias);
  }

  @Get('current')
  @UseGuards(AuthGuard, ActiveOrganizationGuard)
  @ApiOperation({ summary: 'Get current organization' })
  getCurrent(@ActiveOrganization() organization: OrganizationEntity) {
    return new ApiResponse(organization);
  }

  @Get('check-availability/:alias')
  @UseGuards(AppGuard.for(App.Learn, App.Admin, App.SuperAdmin))
  @ApiOperation({ summary: 'Check alias availability' })
  async checkAvailability(@Param('alias') alias: string) {
    return this.organizationsService.checkAliasAvailability(alias);
  }
}
