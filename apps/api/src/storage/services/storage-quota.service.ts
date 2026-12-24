import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DatabaseService } from '../../common/database/database.service';

type Executor = DatabaseService | Prisma.TransactionClient;

@Injectable()
export class StorageQuotaService {
  constructor(private readonly db: DatabaseService) {}

  mbToBytes(mb: number): bigint {
    return BigInt(mb) * 1024n * 1024n;
  }

  /**
   * Atomically reserves `bytes` for the organization, only if
   * used + reserved + bytes stays within `limitBytes`. Returns false
   * (no row changed) when the quota would be exceeded.
   */
  async reserve(
    organizationId: string,
    bytes: bigint,
    limitBytes: bigint,
    executor: Executor = this.db,
  ): Promise<boolean> {
    const affected = await executor.$executeRaw`
      UPDATE "organization_storages"
      SET "reservedBytes" = "reservedBytes" + ${bytes}, "updatedAt" = now()
      WHERE "organizationId" = ${organizationId}
        AND "usedBytes" + "reservedBytes" + ${bytes} <= ${limitBytes}
    `;
    return affected === 1;
  }

  /** Releases a reservation without ever counting it as used (abandoned/failed upload). */
  async release(
    organizationId: string,
    bytes: bigint,
    executor: Executor = this.db,
  ): Promise<void> {
    await executor.$executeRaw`
      UPDATE "organization_storages"
      SET "reservedBytes" = GREATEST("reservedBytes" - ${bytes}, 0), "updatedAt" = now()
      WHERE "organizationId" = ${organizationId}
    `;
  }

  /** Turns a reservation into real usage once the upload is verified. */
  async commit(
    organizationId: string,
    reservedBytes: bigint,
    actualBytes: bigint,
    executor: Executor = this.db,
  ): Promise<void> {
    await executor.$executeRaw`
      UPDATE "organization_storages"
      SET "reservedBytes" = GREATEST("reservedBytes" - ${reservedBytes}, 0),
          "usedBytes" = "usedBytes" + ${actualBytes},
          "updatedAt" = now()
      WHERE "organizationId" = ${organizationId}
    `;
  }

  /** Frees previously-used bytes when a ready asset is purged. */
  async releaseUsed(
    organizationId: string,
    bytes: bigint,
    executor: Executor = this.db,
  ): Promise<void> {
    await executor.$executeRaw`
      UPDATE "organization_storages"
      SET "usedBytes" = GREATEST("usedBytes" - ${bytes}, 0), "updatedAt" = now()
      WHERE "organizationId" = ${organizationId}
    `;
  }

  async getUsage(
    organizationId: string,
  ): Promise<{ usedBytes: bigint; reservedBytes: bigint }> {
    const row = await this.db.organizationStorage.findUniqueOrThrow({
      where: { organizationId },
    });
    return { usedBytes: row.usedBytes, reservedBytes: row.reservedBytes };
  }
}
