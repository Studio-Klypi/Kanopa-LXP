import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  AssetPurpose,
  AssetStatus,
  AssetVisibility,
  EntitlementKey,
  OrganizationRole,
} from '@prisma/client';
import {
  ApiResponse,
  effectiveMaxSizeMb,
  OrganizationStorageSummary,
  StorageErrorCode,
} from '@kanopa/types';
import { DatabaseService } from '../common/database/database.service';
import { EntitlementService } from '../common/services/entitlement/entitlement.service';
import { OrganizationEntity } from '../common/entities/organization/organization.entity';
import { AssetEntity } from '../common/entities/system/asset.entity';
import { ASSET_INCLUDES } from '../common/constants/system/asset.constants';
import { StorageQuotaService } from './services/storage-quota.service';
import { StorageClientService } from './services/storage-client.service';
import { AssetReferenceService } from './services/asset-reference.service';
import { CreateUploadDto } from './dto/create-upload.dto';
import { QUOTA_EXEMPT_PURPOSES, rulesFor } from './storage-purpose.util';

/** Purposes the builder's/account's upload endpoint currently serves. */
const SUPPORTED_PURPOSES: AssetPurpose[] = [
  AssetPurpose.programCover,
  AssetPurpose.stageCover,
  AssetPurpose.orgBranding,
  AssetPurpose.sectionImage,
  AssetPurpose.sectionFile,
  AssetPurpose.linkPreview,
  AssetPurpose.userAvatar,
];

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly quota: StorageQuotaService,
    private readonly client: StorageClientService,
    private readonly entitlements: EntitlementService,
    private readonly references: AssetReferenceService,
  ) {}

  private planLimits(organization: OrganizationEntity) {
    const quotaMb = this.entitlements.resolve<number>(
      organization,
      EntitlementKey.limit_storageQuotaMb,
    );
    const maxFileMb = this.entitlements.resolve<number>(
      organization,
      EntitlementKey.limit_storageMaxFileMb,
    );
    return { quotaMb, maxFileMb };
  }

  private async asset(organizationId: string, id: string) {
    const asset = await this.db.asset.findUnique({
      where: { id_organizationId: { id, organizationId } },
      include: ASSET_INCLUDES,
    });
    if (!asset) throw new NotFoundException('Asset not found.');
    return asset;
  }

  /**
   * A user's own avatar only requires ownership — no particular role.
   * Every other purpose is an organization-wide business asset, reserved
   * for creators/admins (RoleGuard.canActivate's own convention: admin
   * always passes regardless of the role list).
   */
  private assertCanManage(
    purpose: AssetPurpose,
    role: OrganizationRole,
    userId: string,
    uploadedById: string | null,
  ) {
    if (purpose === AssetPurpose.userAvatar) {
      if (uploadedById !== userId)
        throw new ForbiddenException('You can only manage your own avatar.');
      return;
    }
    if (role !== OrganizationRole.creator && role !== OrganizationRole.admin)
      throw new ForbiddenException(
        'Only creators or admins can manage this asset.',
      );
  }

  async createUpload(
    userId: string,
    role: OrganizationRole,
    organization: OrganizationEntity,
    dto: CreateUploadDto,
  ) {
    if (!SUPPORTED_PURPOSES.includes(dto.purpose))
      throw new BadRequestException('This purpose is not supported yet.');
    if (
      dto.purpose !== AssetPurpose.userAvatar &&
      role !== OrganizationRole.creator &&
      role !== OrganizationRole.admin
    )
      throw new ForbiddenException(
        'Only creators or admins can upload this kind of asset.',
      );

    const rule = rulesFor(dto.purpose);
    if (!rule.acceptedMimeTypes.includes(dto.mimeType))
      throw new UnprocessableEntityException({
        code: StorageErrorCode.InvalidType,
        message: 'Unsupported file type for this purpose.',
      });

    const { quotaMb, maxFileMb } = this.planLimits(organization);
    const maxSizeMb = effectiveMaxSizeMb(rule.maxSizeMb, maxFileMb);
    const maxSizeBytes = this.quota.mbToBytes(maxSizeMb);
    const sizeBytes = BigInt(dto.size);
    if (sizeBytes > maxSizeBytes)
      throw new UnprocessableEntityException({
        code: StorageErrorCode.TooLarge,
        message: `File exceeds the ${maxSizeMb} MB limit for this usage.`,
        maxSizeMb,
      });

    const limitBytes = this.quota.mbToBytes(quotaMb);

    const asset = await this.db.$transaction(async (tx) => {
      if (rule.countsTowardQuota) {
        const reserved = await this.quota.reserve(
          organization.id,
          sizeBytes,
          limitBytes,
          tx,
        );
        if (!reserved) {
          const usage = await tx.organizationStorage.findUniqueOrThrow({
            where: { organizationId: organization.id },
          });
          throw new ConflictException({
            code: StorageErrorCode.QuotaExceeded,
            message: 'Storage quota exceeded.',
            usedBytes: Number(usage.usedBytes + usage.reservedBytes),
            limitBytes: Number(limitBytes),
          });
        }
      }

      const created = await tx.asset.create({
        data: {
          organizationId: organization.id,
          purpose: dto.purpose,
          visibility: rule.visibility as unknown as AssetVisibility,
          originalName: dto.fileName,
          mimeType: dto.mimeType,
          size: sizeBytes,
          status: AssetStatus.pending,
          uploadedById: userId,
          key: '',
        },
      });

      return tx.asset.update({
        where: { id_organizationId: { id: created.id, organizationId: organization.id } },
        data: { key: this.client.key(organization.id, created.id) },
      });
    });

    const bucket = this.client.bucketFor(asset.visibility);
    const presigned = await this.client.presignPut(bucket, asset.key, {
      contentType: dto.mimeType,
      contentLength: dto.size,
      originalName: dto.fileName,
    });

    return new ApiResponse({
      assetId: asset.id,
      uploadUrl: presigned.url,
      headers: presigned.headers,
      expiresAt: presigned.expiresAt,
    });
  }

  async complete(
    userId: string,
    role: OrganizationRole,
    organizationId: string,
    id: string,
  ) {
    const asset = await this.asset(organizationId, id);
    this.assertCanManage(asset.purpose, role, userId, asset.uploadedById);
    if (asset.status !== AssetStatus.pending)
      throw new UnprocessableEntityException({
        code: StorageErrorCode.VerificationFailed,
        message: 'Asset is not pending verification.',
      });

    const rule = rulesFor(asset.purpose);
    const bucket = this.client.bucketFor(asset.visibility);
    const fail = async (reason: string) => {
      await this.client.deleteObject(bucket, asset.key);
      await this.db.$transaction(async (tx) => {
        await tx.asset.update({
          where: { id_organizationId: { id: asset.id, organizationId } },
          data: { status: AssetStatus.failed },
        });
        if (rule.countsTowardQuota)
          await this.quota.release(organizationId, asset.size, tx);
      });
      throw new UnprocessableEntityException({
        code: StorageErrorCode.VerificationFailed,
        message: reason,
      });
    };

    const head = await this.client.head(bucket, asset.key);
    if (!head) return fail('Uploaded object not found.');

    const sniffed = await this.client.sniff(bucket, asset.key);
    const realMimeType = sniffed.mimeType ?? asset.mimeType;
    if (
      rule.acceptedMimeTypes.length > 0 &&
      !rule.acceptedMimeTypes.includes(realMimeType)
    )
      return fail('File signature does not match an accepted type.');

    const realSizeBytes = BigInt(head.size);
    if (realSizeBytes > asset.size)
      return fail('Uploaded file is larger than declared.');

    const updated = await this.db.$transaction(async (tx) => {
      const ready = await tx.asset.update({
        where: { id_organizationId: { id: asset.id, organizationId } },
        data: {
          status: AssetStatus.ready,
          mimeType: realMimeType,
          size: realSizeBytes,
          width: sniffed.width ?? null,
          height: sniffed.height ?? null,
          readyAt: new Date(),
        },
        include: ASSET_INCLUDES,
      });
      if (rule.countsTowardQuota)
        await this.quota.commit(organizationId, asset.size, realSizeBytes, tx);
      return ready;
    });

    return new ApiResponse(new AssetEntity(updated));
  }

  async remove(
    userId: string,
    role: OrganizationRole,
    organizationId: string,
    id: string,
  ) {
    const asset = await this.asset(organizationId, id);
    this.assertCanManage(asset.purpose, role, userId, asset.uploadedById);
    if (asset.deletedAt) return new ApiResponse(new AssetEntity(asset));

    if (await this.references.isReferenced(asset.id))
      throw new ConflictException({
        code: StorageErrorCode.StillReferenced,
        message: 'Asset is still referenced and cannot be deleted.',
      });

    const updated = await this.db.asset.update({
      where: { id_organizationId: { id: asset.id, organizationId } },
      data: { deletedAt: new Date() },
      include: ASSET_INCLUDES,
    });

    return new ApiResponse(new AssetEntity(updated));
  }

  async getOrganizationStorage(
    organization: OrganizationEntity,
  ): Promise<ApiResponse<OrganizationStorageSummary>> {
    const { quotaMb, maxFileMb } = this.planLimits(organization);
    const usage = await this.quota.getUsage(organization.id);

    const breakdown = await this.db.asset.groupBy({
      by: ['purpose'],
      where: {
        organizationId: organization.id,
        status: AssetStatus.ready,
        deletedAt: null,
        purpose: { notIn: QUOTA_EXEMPT_PURPOSES },
      },
      _sum: { size: true },
      _count: { _all: true },
    });

    return new ApiResponse({
      usedBytes: Number(usage.usedBytes),
      limitBytes: Number(this.quota.mbToBytes(quotaMb)),
      maxFileBytes: Number(this.quota.mbToBytes(maxFileMb)),
      breakdown: breakdown.map((row) => ({
        purpose: row.purpose as unknown as OrganizationStorageSummary['breakdown'][number]['purpose'],
        bytes: Number(row._sum.size ?? 0),
        count: row._count._all,
      })),
    });
  }
}
