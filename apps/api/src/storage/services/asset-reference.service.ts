import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../common/database/database.service';

/**
 * Single place that knows every column an Asset can be referenced from.
 * Keep this in sync with schemas/system/asset.prisma's `linked*` relations.
 */
@Injectable()
export class AssetReferenceService {
  constructor(private readonly db: DatabaseService) {}

  async isReferenced(assetId: string): Promise<boolean> {
    const [{ referenced }] = await this.db.$queryRaw<{ referenced: boolean }[]>`
      SELECT EXISTS (
        SELECT 1 FROM "programs" WHERE "coverId" = ${assetId}
        UNION ALL
        SELECT 1 FROM "image_sections" WHERE "assetId" = ${assetId}
        UNION ALL
        SELECT 1 FROM "file_sections" WHERE "assetId" = ${assetId} OR EXISTS (
          SELECT 1 FROM jsonb_each_text(COALESCE("assetIdByLang", '{}'::jsonb)) AS kv(lang, value)
          WHERE kv.value = ${assetId}
        )
        UNION ALL
        SELECT 1 FROM "carousel_slides" WHERE "assetId" = ${assetId}
        UNION ALL
        SELECT 1 FROM "quiz_questions" WHERE "assetId" = ${assetId}
        UNION ALL
        SELECT 1 FROM "timeline_items" WHERE "assetId" = ${assetId}
        UNION ALL
        SELECT 1 FROM "link_sections" WHERE "ogImageAssetId" = ${assetId}
        UNION ALL
        SELECT 1 FROM "users" WHERE "avatarAssetId" = ${assetId}
        UNION ALL
        SELECT 1 FROM "organizations" WHERE "logoAssetId" = ${assetId}
      ) AS referenced
    `;
    return referenced;
  }
}
