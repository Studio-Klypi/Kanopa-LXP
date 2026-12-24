/*
  Warnings:

  - Added the required column `purpose` to the `assets` table without a default value. This is not possible if the table is not empty.
  - Added the required column `visibility` to the `assets` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AssetPurpose" AS ENUM ('programCover', 'orgBranding', 'sectionImage', 'sectionFile', 'linkPreview', 'submission', 'packageSource');

-- CreateEnum
CREATE TYPE "AssetVisibility" AS ENUM ('public', 'private');

-- AlterEnum
ALTER TYPE "AssetStatus" ADD VALUE 'failed';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "EntitlementKey" ADD VALUE 'limit_storageQuotaMb';
ALTER TYPE "EntitlementKey" ADD VALUE 'limit_storageMaxFileMb';

-- DropForeignKey
ALTER TABLE "assets" DROP CONSTRAINT "assets_organizationId_fkey";

-- AlterTable
ALTER TABLE "assets" ADD COLUMN     "deletedAt" TIMESTAMPTZ(3),
ADD COLUMN     "purpose" "AssetPurpose" NOT NULL,
ADD COLUMN     "readyAt" TIMESTAMPTZ(3),
ADD COLUMN     "visibility" "AssetVisibility" NOT NULL;

-- CreateTable
CREATE TABLE "organization_storages" (
    "organizationId" TEXT NOT NULL,
    "usedBytes" BIGINT NOT NULL DEFAULT 0,
    "reservedBytes" BIGINT NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "organization_storages_pkey" PRIMARY KEY ("organizationId")
);

-- Backfill: create a storage row for every pre-existing organization
INSERT INTO "organization_storages" ("organizationId", "usedBytes", "reservedBytes", "updatedAt")
SELECT "id", 0, 0, now() FROM "organizations"
ON CONFLICT ("organizationId") DO NOTHING;

-- CreateIndex
CREATE INDEX "assets_organizationId_status_idx" ON "assets"("organizationId", "status");

-- CreateIndex
CREATE INDEX "assets_status_createdAt_idx" ON "assets"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_storages" ADD CONSTRAINT "organization_storages_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
