import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { ActiveOrganizationGuard } from '../common/guards/organization/active-organization.guard';
import { ActiveOrganization } from '../common/decorators/active-organization.decorator';
import { OrganizationEntity } from '../common/entities/organization/organization.entity';
import { ApiResponse, App } from '@kanopa/types';
import {
  ApiBody,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { AppGuard } from '../common/guards/app.guard';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import { UserEntity } from '../common/entities/auth/user.entity';
import { CacheControl } from '../common/decorators/cache-control.decorator';
import { RoleGuard } from '../common/guards/role.guard';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { UpdateOrganizationLogoDto } from './dto/update-organization-logo.dto';
import { OrganizationRole } from '@prisma/client';
import { StorageService } from '../storage/storage.service';

@Controller('organizations')
export class OrganizationsController {
  constructor(
    private readonly organizationsService: OrganizationsService,
    private readonly storageService: StorageService,
  ) {}

  @Get('public/:alias')
  @UseGuards(AppGuard.for(App.Auth, App.Shop, App.Invitation))
  @CacheControl('public, max-age=60')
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

  @Get('storage')
  @UseGuards(
    AppGuard.for(App.Builder, App.Admin),
    AuthGuard,
    ActiveOrganizationGuard,
    RoleGuard.for(OrganizationRole.creator),
  )
  @ApiOperation({ summary: 'Get organization storage usage' })
  getStorage(@ActiveOrganization() organization: OrganizationEntity) {
    return this.storageService.getOrganizationStorage(organization);
  }

  @Get('check-availability/:alias')
  @UseGuards(AppGuard.for(App.Learn, App.Admin, App.SuperAdmin))
  @ApiOperation({ summary: 'Check alias availability' })
  async checkAvailability(@Param('alias') alias: string) {
    return this.organizationsService.checkAliasAvailability(alias);
  }

  @Post()
  @UseGuards(AuthGuard, AppGuard.for(App.Learn, App.Admin))
  @ApiOperation({ summary: 'Create organization' })
  @ApiBody({ type: CreateOrganizationDto })
  async create(
    @ActiveUser() user: UserEntity,
    @Body() body: CreateOrganizationDto,
  ) {
    return this.organizationsService.create(user.id, body);
  }

  @Put('save')
  @UseGuards(AppGuard.for(App.Admin), AuthGuard, RoleGuard.for())
  @ApiOperation({ summary: 'Update organization' })
  @ApiBody({ type: UpdateOrganizationDto })
  @ApiConflictResponse({ description: 'Alias is already taken.' })
  @ApiNotFoundResponse({ description: 'Organization not found.' })
  async update(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Body() body: UpdateOrganizationDto,
  ) {
    return this.organizationsService.update(user.id, organization.id, body);
  }

  @Patch('save/logo')
  @UseGuards(AppGuard.for(App.Admin), AuthGuard, RoleGuard.for())
  @ApiOperation({ summary: 'Update organization logo' })
  @ApiBody({ type: UpdateOrganizationLogoDto })
  @ApiNotFoundResponse({ description: 'Organization not found.' })
  async updateLogo(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Body() body: UpdateOrganizationLogoDto,
  ) {
    return this.organizationsService.updateLogo(
      user.id,
      organization.id,
      body,
    );
  }
}
