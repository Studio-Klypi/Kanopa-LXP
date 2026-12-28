/*
  Warnings:

  - Added the required column `description` to the `stages` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "AssetPurpose" ADD VALUE 'stageCover';

-- AlterTable
-- existing rows are backfilled via the DEFAULT below (same empty-translation shape as
-- TranslationUtils.buildTranslation()); the DEFAULT is then dropped so every row going
-- forward must set it explicitly, same as `title` on this table
ALTER TABLE "stages" ADD COLUMN     "coverId" TEXT,
ADD COLUMN     "description" JSONB NOT NULL DEFAULT '{"fr":null,"en":null,"de":null,"es":null,"ja":null}'::jsonb;

ALTER TABLE "stages" ALTER COLUMN "description" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "stages_coverId_idx" ON "stages"("coverId");

-- AddForeignKey
ALTER TABLE "stages" ADD CONSTRAINT "stages_coverId_organizationId_fkey" FOREIGN KEY ("coverId", "organizationId") REFERENCES "assets"("id", "organizationId") ON DELETE RESTRICT ON UPDATE RESTRICT;
