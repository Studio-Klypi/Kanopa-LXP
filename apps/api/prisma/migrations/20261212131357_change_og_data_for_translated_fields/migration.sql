/*
  Warnings:

  - You are about to drop the column `ogDescriptionByLang` on the `link_sections` table. All the data in the column will be lost.
  - You are about to drop the column `ogSiteNameByLang` on the `link_sections` table. All the data in the column will be lost.
  - You are about to drop the column `ogTitleByLang` on the `link_sections` table. All the data in the column will be lost.
  - The `ogTitle` column on the `link_sections` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `ogDescription` column on the `link_sections` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `ogSiteName` column on the `link_sections` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "link_sections" DROP COLUMN "ogDescriptionByLang",
DROP COLUMN "ogSiteNameByLang",
DROP COLUMN "ogTitleByLang",
DROP COLUMN "ogTitle",
ADD COLUMN     "ogTitle" JSONB,
DROP COLUMN "ogDescription",
ADD COLUMN     "ogDescription" JSONB,
DROP COLUMN "ogSiteName",
ADD COLUMN     "ogSiteName" JSONB;
