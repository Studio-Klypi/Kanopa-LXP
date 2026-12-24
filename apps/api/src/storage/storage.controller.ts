import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { App } from '@kanopa/types';
import { OrganizationRole } from '@prisma/client';
import { StorageService } from './storage.service';
import { AppGuard } from '../common/guards/app.guard';
import { AuthGuard } from '../common/guards/auth.guard';
import { ActiveOrganizationGuard } from '../common/guards/organization/active-organization.guard';
import { ActiveOrganization } from '../common/decorators/active-organization.decorator';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import { ActiveRole } from '../common/decorators/active-role.decorator';
import { OrganizationEntity } from '../common/entities/organization/organization.entity';
import { UserEntity } from '../common/entities/auth/user.entity';
import { CreateUploadDto } from './dto/create-upload.dto';

// No class-level RoleGuard: who may act depends on the asset's `purpose`
// (business assets need creator/admin, a user's own avatar doesn't need any
// particular role) — StorageService enforces it per-purpose instead.
@ApiTags('Storage')
@UseGuards(
  AppGuard.for(App.Builder, App.Admin, App.Learn),
  AuthGuard,
  ActiveOrganizationGuard,
)
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('uploads')
  @ApiOperation({ summary: 'Request a presigned upload URL for a new asset' })
  @ApiBody({ type: CreateUploadDto })
  async createUpload(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @ActiveRole() role: OrganizationRole,
    @Body() body: CreateUploadDto,
  ) {
    return this.storageService.createUpload(user.id, role, organization, body);
  }

  @Post('assets/:id/complete')
  @ApiOperation({ summary: 'Verify and finalize an uploaded asset' })
  async complete(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @ActiveRole() role: OrganizationRole,
    @Param('id') id: string,
  ) {
    return this.storageService.complete(user.id, role, organization.id, id);
  }

  @Delete('assets/:id')
  @ApiOperation({ summary: 'Soft-delete an asset' })
  async remove(
    @ActiveUser() user: UserEntity,
    @ActiveOrganization() organization: OrganizationEntity,
    @ActiveRole() role: OrganizationRole,
    @Param('id') id: string,
  ) {
    return this.storageService.remove(user.id, role, organization.id, id);
  }
}
