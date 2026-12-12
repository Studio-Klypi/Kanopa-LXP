/*
  Warnings:

  - The `title` column on the `video_sections` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "video_sections" DROP COLUMN "title",
ADD COLUMN     "title" JSONB;
