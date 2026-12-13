-- AlterTable
ALTER TABLE "programs" ADD COLUMN     "publishedVersionId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "programs_publishedVersionId_key" ON "programs"("publishedVersionId");

-- CreateIndex
CREATE UNIQUE INDEX "programs_id_publishedVersionId_key" ON "programs"("id", "publishedVersionId");

-- AddForeignKey
ALTER TABLE "programs" ADD CONSTRAINT "programs_id_publishedVersionId_fkey" FOREIGN KEY ("id", "publishedVersionId") REFERENCES "program_versions"("programId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

