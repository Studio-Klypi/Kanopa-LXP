/*
  Warnings:

  - The values [limit_storeCommissionRate] on the enum `EntitlementKey` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "EntitlementKey_new" AS ENUM ('feature_qualiopi', 'feature_store', 'feature_customDomain', 'feature_customSmtp', 'feature_customLrs', 'limit_maxActiveLearners', 'limit_maxPowerUsers', 'value_storeCommissionRate');
ALTER TABLE "plan_entitlements" ALTER COLUMN "key" TYPE "EntitlementKey_new" USING ("key"::text::"EntitlementKey_new");
ALTER TABLE "organization_entitlement_overrides" ALTER COLUMN "key" TYPE "EntitlementKey_new" USING ("key"::text::"EntitlementKey_new");
ALTER TYPE "EntitlementKey" RENAME TO "EntitlementKey_old";
ALTER TYPE "EntitlementKey_new" RENAME TO "EntitlementKey";
DROP TYPE "public"."EntitlementKey_old";
COMMIT;
