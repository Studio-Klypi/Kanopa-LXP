import {
  Body,
  Controller,
  Delete,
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
  ApiExtraModels,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnprocessableEntityResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { ActiveOrganization } from '../../common/decorators/active-organization.decorator';
import { OrganizationEntity } from '../../common/entities/organization/organization.entity';
import { UpdateProgramCoverDto } from './dto/program/update-cover.dto';
import { CreateStageDto } from './dto/stage/create-stage.dto';
import { ActiveUser } from '../../common/decorators/active-user.decorator';
import { UserEntity } from '../../common/entities/auth/user.entity';
import { UpdateStageDto } from './dto/stage/update-stage.dto';
import { UpdateStageCoverDto } from './dto/stage/update-stage-cover.dto';
import { MoveStageDto } from './dto/stage/move-stage.dto';
import { CreateContentDto } from './dto/content/create-content.dto';
import { UpdateContentDto } from './dto/content/update-content.dto';
import { MoveContentDto } from './dto/content/move-content.dto';
import { CreateSectionDto } from './dto/section/create-section.dto';
import { UpdateSectionDto } from './dto/section/update-section.dto';
import { MoveSectionDto } from './dto/section/move-section.dto';
import { UpdateSectionCarouselConfigDto } from './dto/section/config/update-carousel-section-config.dto';
import { UpdateSectionFileConfigDto } from './dto/section/config/update-file-section-config.dto';
import { UpdateSectionFormConfigDto } from './dto/section/config/update-form-section-config.dto';
import { UpdateSectionImageConfigDto } from './dto/section/config/update-image-section-config.dto';
import { UpdateSectionLinkConfigDto } from './dto/section/config/update-link-section-config.dto';
import { UpdateSectionQuizConfigDto } from './dto/section/config/update-quiz-section-config.dto';
import { UpdateSectionTaskListConfigDto } from './dto/section/config/update-tasklist-section-config.dto';
import { UpdateSectionTextConfigDto } from './dto/section/config/update-text-section-config.dto';
import { UpdateSectionTimelineConfigDto } from './dto/section/config/update-timeline-section-config.dto';
import { UpdateSectionUploadConfigDto } from './dto/section/config/update-upload-section-config.dto';
import { UpdateSectionVideoConfigDto } from './dto/section/config/update-video-section-config.dto';
import { CreateConditionDto } from './dto/condition/create-condition.dto';
import { UpdateConditionDto } from './dto/condition/update-condition.dto';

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

  @Put(':programId/cover')
  @ApiOperation({ summary: 'Update program cover' })
  @ApiBody({ type: UpdateProgramCoverDto })
  @ApiNotFoundResponse({ description: 'Program not found.' })
  async updateCover(
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Body() body: UpdateProgramCoverDto,
  ) {
    return this.builderService.updateCover(organization.id, programId, body);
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

  @Put(':programId/stages/:stageId/cover')
  @ApiOperation({ summary: 'Update stage cover' })
  @ApiBody({ type: UpdateStageCoverDto })
  @ApiNotFoundResponse({ description: 'Program or stage not found.' })
  async updateStageCover(
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Body() body: UpdateStageCoverDto,
  ) {
    return this.builderService.updateStageCover(
      organization.id,
      programId,
      stageId,
      body,
    );
  }

  @Delete(':programId/stages/:stageId')
  @ApiOperation({ summary: 'Delete a stage' })
  @ApiNotFoundResponse({ description: 'Program or stage not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async deleteStage(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
  ) {
    return this.builderService.deleteStage(
      user.id,
      organization.id,
      programId,
      stageId,
    );
  }

  @Post(':programId/stages/:stageId/duplicate')
  @ApiOperation({ summary: 'Duplicate a stage' })
  @ApiNotFoundResponse({ description: 'Program or stage not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async duplicateStage(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
  ) {
    return this.builderService.duplicateStage(
      user.id,
      organization.id,
      programId,
      stageId,
    );
  }

  @Put(':programId/stages/:stageId/position')
  @ApiOperation({ summary: 'Move a stage to a new position' })
  @ApiBody({ type: MoveStageDto })
  @ApiNotFoundResponse({ description: 'Program or stage not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async moveStage(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Body() body: MoveStageDto,
  ) {
    return this.builderService.moveStage(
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

  @Delete(':programId/stages/:stageId/contents/:contentId')
  @ApiOperation({ summary: 'Delete a content' })
  @ApiNotFoundResponse({ description: 'Program, stage or content not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async deleteContent(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
  ) {
    return this.builderService.deleteContent(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
    );
  }

  @Post(':programId/stages/:stageId/contents/:contentId/duplicate')
  @ApiOperation({ summary: 'Duplicate a content' })
  @ApiNotFoundResponse({ description: 'Program, stage or content not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async duplicateContent(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
  ) {
    return this.builderService.duplicateContent(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
    );
  }

  @Put(':programId/stages/:stageId/contents/:contentId/position')
  @ApiOperation({ summary: 'Move a content to a new position or stage' })
  @ApiBody({ type: MoveContentDto })
  @ApiNotFoundResponse({ description: 'Program, stage or content not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async moveContent(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Body() body: MoveContentDto,
  ) {
    return this.builderService.moveContent(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      body,
    );
  }

  // sections
  @Post(':programId/stages/:stageId/contents/:contentId/sections')
  @ApiOperation({ summary: 'Create a section' })
  @ApiBody({ type: CreateSectionDto })
  @ApiNotFoundResponse({ description: 'Program, stage or content not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async createSection(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Body() body: CreateSectionDto,
  ) {
    return this.builderService.createSection(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      body,
    );
  }

  @Put(':programId/stages/:stageId/contents/:contentId/sections/:sectionId')
  @ApiOperation({ summary: 'Update a section' })
  @ApiBody({ type: UpdateSectionDto })
  @ApiNotFoundResponse({
    description: 'Program, stage, content or section not found.',
  })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async updateSection(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Param('sectionId') sectionId: string,
    @Body() body: UpdateSectionDto,
  ) {
    return this.builderService.updateSection(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      sectionId,
      body,
    );
  }

  @Put(
    ':programId/stages/:stageId/contents/:contentId/sections/:sectionId/config',
  )
  @ApiOperation({ summary: 'Update a section config' })
  @ApiExtraModels(
    UpdateSectionCarouselConfigDto,
    UpdateSectionFileConfigDto,
    UpdateSectionFormConfigDto,
    UpdateSectionImageConfigDto,
    UpdateSectionLinkConfigDto,
    UpdateSectionQuizConfigDto,
    UpdateSectionTaskListConfigDto,
    UpdateSectionTextConfigDto,
    UpdateSectionTimelineConfigDto,
    UpdateSectionUploadConfigDto,
    UpdateSectionVideoConfigDto,
  )
  @ApiBody({
    description:
      'Shape depends on the section type, resolved server-side from the persisted section.',
    schema: {
      oneOf: [
        { $ref: getSchemaPath(UpdateSectionCarouselConfigDto) },
        { $ref: getSchemaPath(UpdateSectionFileConfigDto) },
        { $ref: getSchemaPath(UpdateSectionFormConfigDto) },
        { $ref: getSchemaPath(UpdateSectionImageConfigDto) },
        { $ref: getSchemaPath(UpdateSectionLinkConfigDto) },
        { $ref: getSchemaPath(UpdateSectionQuizConfigDto) },
        { $ref: getSchemaPath(UpdateSectionTaskListConfigDto) },
        { $ref: getSchemaPath(UpdateSectionTextConfigDto) },
        { $ref: getSchemaPath(UpdateSectionTimelineConfigDto) },
        { $ref: getSchemaPath(UpdateSectionUploadConfigDto) },
        { $ref: getSchemaPath(UpdateSectionVideoConfigDto) },
      ],
    },
  })
  @ApiNotFoundResponse({
    description: 'Program, stage, content or section not found.',
  })
  @ApiUnprocessableEntityResponse({
    description: 'Invalid config for this section type, or no draft version.',
  })
  async updateSectionConfig(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Param('sectionId') sectionId: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.builderService.updateSectionConfig(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      sectionId,
      body,
    );
  }

  @Delete(':programId/stages/:stageId/contents/:contentId/sections/:sectionId')
  @ApiOperation({ summary: 'Delete a section' })
  @ApiNotFoundResponse({
    description: 'Program, stage, content or section not found.',
  })
  async deleteSection(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Param('sectionId') sectionId: string,
  ) {
    return this.builderService.deleteSection(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      sectionId,
    );
  }

  @Post(
    ':programId/stages/:stageId/contents/:contentId/sections/:sectionId/duplicate',
  )
  @ApiOperation({ summary: 'Duplicate a section' })
  @ApiNotFoundResponse({
    description: 'Program, stage, content or section not found.',
  })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async duplicateSection(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Param('sectionId') sectionId: string,
  ) {
    return this.builderService.duplicateSection(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      sectionId,
    );
  }

  @Put(
    ':programId/stages/:stageId/contents/:contentId/sections/:sectionId/position',
  )
  @ApiOperation({ summary: 'Move a section to a new position or content' })
  @ApiBody({ type: MoveSectionDto })
  @ApiNotFoundResponse({
    description: 'Program, stage, content or section not found.',
  })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async moveSection(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Param('sectionId') sectionId: string,
    @Body() body: MoveSectionDto,
  ) {
    return this.builderService.moveSection(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      sectionId,
      body,
    );
  }

  // conditions
  @Post(':programId/stages/:stageId/conditions')
  @ApiOperation({ summary: 'Create a stage unlock condition' })
  @ApiBody({ type: CreateConditionDto })
  @ApiNotFoundResponse({ description: 'Program or stage not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async createStageCondition(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Body() body: CreateConditionDto,
  ) {
    return this.builderService.createCondition(
      user.id,
      organization.id,
      programId,
      stageId,
      null,
      body,
    );
  }

  @Post(':programId/stages/:stageId/contents/:contentId/conditions')
  @ApiOperation({ summary: 'Create a content unlock condition' })
  @ApiBody({ type: CreateConditionDto })
  @ApiNotFoundResponse({ description: 'Program, stage or content not found.' })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async createContentCondition(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Body() body: CreateConditionDto,
  ) {
    return this.builderService.createCondition(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      body,
    );
  }

  @Put(':programId/stages/:stageId/conditions/:conditionId')
  @ApiOperation({ summary: 'Update a stage unlock condition' })
  @ApiBody({ type: UpdateConditionDto })
  @ApiNotFoundResponse({
    description: 'Program, stage or condition not found.',
  })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async updateStageCondition(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('conditionId') conditionId: string,
    @Body() body: UpdateConditionDto,
  ) {
    return this.builderService.updateCondition(
      user.id,
      organization.id,
      programId,
      stageId,
      null,
      conditionId,
      body,
    );
  }

  @Put(':programId/stages/:stageId/contents/:contentId/conditions/:conditionId')
  @ApiOperation({ summary: 'Update a content unlock condition' })
  @ApiBody({ type: UpdateConditionDto })
  @ApiNotFoundResponse({
    description: 'Program, stage, content or condition not found.',
  })
  @ApiUnprocessableEntityResponse({
    description: 'No draft version for this program.',
  })
  async updateContentCondition(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Param('conditionId') conditionId: string,
    @Body() body: UpdateConditionDto,
  ) {
    return this.builderService.updateCondition(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      conditionId,
      body,
    );
  }

  @Delete(':programId/stages/:stageId/conditions/:conditionId')
  @ApiOperation({ summary: 'Delete a stage unlock condition' })
  @ApiNotFoundResponse({
    description: 'Program, stage or condition not found.',
  })
  async deleteStageCondition(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('conditionId') conditionId: string,
  ) {
    return this.builderService.deleteCondition(
      user.id,
      organization.id,
      programId,
      stageId,
      null,
      conditionId,
    );
  }

  @Delete(
    ':programId/stages/:stageId/contents/:contentId/conditions/:conditionId',
  )
  @ApiOperation({ summary: 'Delete a content unlock condition' })
  @ApiNotFoundResponse({
    description: 'Program, stage, content or condition not found.',
  })
  async deleteContentCondition(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @Param('programId') programId: string,
    @Param('stageId') stageId: string,
    @Param('contentId') contentId: string,
    @Param('conditionId') conditionId: string,
  ) {
    return this.builderService.deleteCondition(
      user.id,
      organization.id,
      programId,
      stageId,
      contentId,
      conditionId,
    );
  }
}
