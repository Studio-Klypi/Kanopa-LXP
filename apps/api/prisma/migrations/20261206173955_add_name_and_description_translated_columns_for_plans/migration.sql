/*
  Warnings:

  - Added the required column `description` to the `plans` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `plans` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "plans" ADD COLUMN     "description" JSONB NOT NULL,
ADD COLUMN     "name" JSONB NOT NULL;
