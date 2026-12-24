import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { AssetStatus } from '@prisma/client';
import { DefaultDuration } from '@kanopa/types';
import { DatabaseService } from '../../common/database/database.service';
import { StorageQuotaService } from './storage-quota.service';
import { StorageClientService } from './storage-client.service';
import { AssetReferenceService } from './asset-reference.service';
import { rulesFor } from '../storage-purpose.util';

const PENDING_TTL_MS = DefaultDuration.Day * 1000;
const ORPHAN_GRACE_MS = DefaultDuration.Week * 1000;

@Injectable()
export class StorageJobsService {
  private readonly logger = new Logger(StorageJobsService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly quota: StorageQuotaService,
    private readonly client: StorageClientService,
    private readonly references: AssetReferenceService,
  ) {}

  @Cron('0 * * * *')
  async expirePending() {
    const expired = await this.db.asset.findMany({
      where: {
        status: AssetStatus.pending,
        createdAt: { lt: new Date(Date.now() - PENDING_TTL_MS) },
      },
    });

    for (const asset of expired) {
      const bucket = this.client.bucketFor(asset.visibility);
      await this.client.deleteObject(bucket, asset.key);

      await this.db.$transaction(async (tx) => {
        await tx.asset.update({
          where: {
            id_organizationId: { id: asset.id, organizationId: asset.organizationId },
          },
          data: { status: AssetStatus.failed },
        });
        if (rulesFor(asset.purpose).countsTowardQuota)
          await this.quota.release(asset.organizationId, asset.size, tx);
      });
    }

    if (expired.length > 0)
      this.logger.log(`${expired.length} pending asset(s) expired.`);
  }

  @Cron('0 3 * * *')
  async purgeOrphans() {
    const candidates = await this.db.asset.findMany({
      where: {
        status: AssetStatus.ready,
        OR: [
          { deletedAt: { not: null } },
          { readyAt: { lt: new Date(Date.now() - ORPHAN_GRACE_MS) } },
        ],
      },
    });

    let purged = 0;
    for (const asset of candidates) {
      if (await this.references.isReferenced(asset.id)) continue;

      const bucket = this.client.bucketFor(asset.visibility);
      await this.client.deleteObject(bucket, asset.key);

      await this.db.$transaction(async (tx) => {
        await tx.asset.delete({
          where: {
            id_organizationId: { id: asset.id, organizationId: asset.organizationId },
          },
        });
        if (rulesFor(asset.purpose).countsTowardQuota)
          await this.quota.releaseUsed(asset.organizationId, asset.size, tx);
      });
      purged++;
    }

    if (purged > 0) this.logger.log(`${purged} orphan asset(s) purged.`);
  }

  @Cron('30 3 * * *')
  async reconcile() {
    await this.db.$executeRaw`
      UPDATE "organization_storages" os
      SET "usedBytes" = COALESCE(u.total, 0),
          "reservedBytes" = COALESCE(r.total, 0),
          "updatedAt" = now()
      FROM (SELECT "organizationId" FROM "organization_storages") AS all_orgs
      LEFT JOIN (
        SELECT "organizationId", SUM(size) AS total FROM "assets"
        WHERE status = 'ready' AND "deletedAt" IS NULL
          AND purpose NOT IN ('userAvatar', 'orgBranding')
        GROUP BY "organizationId"
      ) u USING ("organizationId")
      LEFT JOIN (
        SELECT "organizationId", SUM(size) AS total FROM "assets"
        WHERE status = 'pending'
          AND purpose NOT IN ('userAvatar', 'orgBranding')
        GROUP BY "organizationId"
      ) r USING ("organizationId")
      WHERE os."organizationId" = all_orgs."organizationId"
        AND (os."usedBytes" IS DISTINCT FROM COALESCE(u.total, 0)
          OR os."reservedBytes" IS DISTINCT FROM COALESCE(r.total, 0))
    `;
  }
}
