-- AlterEnum
ALTER TYPE "AssetPurpose" ADD VALUE 'userAvatar';

-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "logoAssetId" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "avatarAssetId" TEXT;

-- CreateIndex
CREATE INDEX "organizations_logoAssetId_idx" ON "organizations"("logoAssetId");

-- CreateIndex
CREATE INDEX "users_avatarAssetId_idx" ON "users"("avatarAssetId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_avatarAssetId_fkey" FOREIGN KEY ("avatarAssetId") REFERENCES "assets"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_logoAssetId_id_fkey" FOREIGN KEY ("logoAssetId", "id") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;
