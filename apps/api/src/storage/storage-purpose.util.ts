import { AssetPurpose } from '@prisma/client';
import { STORAGE_PURPOSE_RULES, StoragePurposeRule } from '@kanopa/types';

/**
 * `@kanopa/types`'s AssetPurpose/AssetVisibility are plain TS enums kept
 * value-compatible with Prisma's generated ones (so the front doesn't need
 * to depend on @prisma/client) — safe to cross at this boundary.
 */
export function rulesFor(purpose: AssetPurpose): StoragePurposeRule {
  return STORAGE_PURPOSE_RULES[purpose as unknown as keyof typeof STORAGE_PURPOSE_RULES];
}

export const QUOTA_EXEMPT_PURPOSES: AssetPurpose[] = Object.values(
  AssetPurpose,
).filter((purpose) => !rulesFor(purpose).countsTowardQuota);
