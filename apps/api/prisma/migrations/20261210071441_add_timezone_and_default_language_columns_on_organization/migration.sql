-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "defaultLanguage" "Language" NOT NULL DEFAULT 'fr',
ADD COLUMN     "timezone" TEXT NOT NULL DEFAULT 'Europe/Paris';
