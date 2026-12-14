import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { BuilderService } from './builder.service';
import { AppGuard } from '../../common/guards/app.guard';
import { App } from '@kanopa/types';
import { AuthGuard } from '../../common/guards/auth.guard';
import { ActiveOrganizationGuard } from '../../common/guards/organization/active-organization.guard';
import { RoleGuard } from '../../common/guards/role.guard';
import { OrganizationRole } from '@prisma/client';
import {
  ApiBody,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { ActiveOrganization } from '../../common/decorators/active-organization.decorator';
import { OrganizationEntity } from '../../common/entities/organization/organization.entity';
import { CreateStageDto } from './dto/stage/create-stage.dto';
import { ActiveUser } from '../../common/decorators/active-user.decorator';
import { UserEntity } from '../../common/entities/auth/user.entity';
import { UpdateStageDto } from './dto/stage/update-stage.dto';
import { CreateContentDto } from './dto/content/create-content.dto';
import { UpdateContentDto } from './dto/content/update-content.dto';

@ApiTags('Program/Builder')
@UseGuards(
  AppGuard.for(App.Builder),
  AuthGuard,
  ActiveOrganizationGuard,
  RoleGuard.for(OrganizationRole.creator),
)
@Controller('builder')
export class BuilderController {
  constructor(private readonly builderService: BuilderService) {}

  @Get(':programId')
  @ApiOperation({ summary: 'Get program details' })
  @ApiNotFoundResponse({ description: 'Program not found.' })
  async get(
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') id: string,
  ) {
    return this.builderService.get(organization.id, id);
  }

  // stages
  @Post(':programId/stages')
  @ApiOperation({ summary: 'Create a stage' })
  @ApiBody({ type: CreateStageDto })
  @ApiNotFoundResponse({ description: 'Program not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async createStage(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Body() body: CreateStageDto,
  ) {
    return this.builderService.createStage(
      user.id,
      organization.id,
      programId,
      body,
    );
  }

  @Put(':programId/stages/:stageId')
  @ApiOperation({ summary: 'Update stage' })
  @ApiBody({ type: UpdateStageDto })
  @ApiNotFoundResponse({ description: 'Program not found.' })
  async updateStage(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Body() body: UpdateStageDto,
  ) {
    return this.builderService.updateStage(
      user.id,
      organization.id,
      programId,
      stageId,
      body,
    );
  }

  // contents
  @Post(':programId/stages/:stageId/contents')
  @ApiOperation({ summary: 'Create a content' })
  @ApiBody({ type: CreateContentDto })
  @ApiNotFoundResponse({ description: 'Program or stage not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async createContent(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Body() body: CreateContentDto,
  ) {
    return this.builderService.createContent(
      user.id,
      organization.id,
      programId,
      stageId,
      body,
    );
  }

  @Put(':programId/stages/:stageId/contents/:contentId')
  @ApiOperation({ summary: 'Update a content' })
  @ApiBody({ type: UpdateContentDto })
  @ApiNotFoundResponse({ description: 'Program, stage or content not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async updateContent(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Body() body: UpdateContentDto,
  ) {
    return this.builderService.updateContent(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      body,
    );
  }
}
