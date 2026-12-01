/*
  Warnings:

  - A unique constraint covering the columns `[email,deletedAt]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "VerificationPurpose" ADD VALUE 'signup';

-- DropIndex
DROP INDEX "users_email_key";

-- CreateIndex
CREATE UNIQUE INDEX "users_email_deletedAt_key" ON "users"("email", "deletedAt");
