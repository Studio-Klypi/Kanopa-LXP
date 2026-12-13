import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { DetailsService } from './details.service';
import { AuthGuard } from '../../common/guards/auth.guard';
import { AppGuard } from '../../common/guards/app.guard';
import { App } from '@kanopa/types';
import {
  ApiBody,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreateProgramDto } from './dto/create-program.dto';
import { ActiveUser } from '../../common/decorators/active-user.decorator';
import { UserEntity } from '../../common/entities/auth/user.entity';
import { ActiveOrganization } from '../../common/decorators/active-organization.decorator';
import { OrganizationEntity } from '../../common/entities/organization/organization.entity';
import { RoleGuard } from '../../common/guards/role.guard';
import { OrganizationRole } from '@prisma/client';
import { ProgramFilters } from '../../common/filters/programs/program.filters';
import { ActiveOrganizationGuard } from '../../common/guards/organization/active-organization.guard';

@ApiTags('Program/Details')
@Controller('details')
export class DetailsController {
  constructor(private readonly detailsService: DetailsService) {}

  @Get()
  @UseGuards(
    AppGuard.for(App.Admin),
    AuthGuard,
    ActiveOrganizationGuard,
    RoleGuard.for(OrganizationRole.creator),
  )
  @ApiOperation({ summary: 'Get programs list' })
  async getList(
    @ActiveOrganization() organization: OrganizationEntity,
    @Query() filters: ProgramFilters,
  ) {
    return this.detailsService.getList(organization.id, filters);
  }

  @Get(':programId')
  @UseGuards(
    AppGuard.for(App.Admin),
    AuthGuard,
    ActiveOrganizationGuard,
    RoleGuard.for(OrganizationRole.creator),
  )
  @ApiOperation({ summary: 'Get program' })
  @ApiNotFoundResponse({ description: 'Program not found.' })
  async get(
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') id: string,
  ) {
    return this.detailsService.get(organization.id, id);
  }

  @Post()
  @UseGuards(
    AppGuard.for(App.Admin),
    AuthGuard,
    ActiveOrganizationGuard,
    RoleGuard.for(OrganizationRole.creator),
  )
  @ApiOperation({ summary: 'Create program' })
  @ApiBody({ type: CreateProgramDto })
  @ApiConflictResponse({ description: 'Slug already exists.' })
  async create(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Body() body: CreateProgramDto,
  ) {
    return this.detailsService.create(user.id, organization, body);
  }

  @Put(':programId')
  @UseGuards(
    AppGuard.for(App.Admin),
    AuthGuard,
    ActiveOrganizationGuard,
    RoleGuard.for(OrganizationRole.creator),
  )
  @ApiOperation({ summary: 'Update program' })
  @ApiBody({ type: CreateProgramDto })
  @ApiNotFoundResponse({ description: 'Program not found.' })
  @ApiConflictResponse({ description: 'Slug already exists.' })
  async update(
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') id: string,
    @Body() body: CreateProgramDto,
  ) {
    return this.detailsService.update(organization, id, body);
  }
}
