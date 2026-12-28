import { AssetPurpose, AssetVisibility } from "../entities/system/asset.js";
import { Nullable } from "../objects/object.js";

const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const OFFICE_MIME_TYPES = [
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
] as const;
const OPENDOCUMENT_MIME_TYPES = [
  "application/vnd.oasis.opendocument.text",
  "application/vnd.oasis.opendocument.spreadsheet",
  "application/vnd.oasis.opendocument.presentation",
] as const;

export interface StoragePurposeRule {
  visibility: AssetVisibility;
  acceptedMimeTypes: readonly string[];
  /** null = no fixed ceiling, only `storage.maxFileMb` applies */
  maxSizeMb: Nullable<number>;
  /** Whether this purpose's bytes count toward the organization's storage quota. */
  countsTowardQuota: boolean;
}

/**
 * Single source of truth for what each AssetPurpose accepts, shared by the
 * API (validation) and the front (DropZone `accept` + displayed limits).
 * SVG is intentionally absent from every allowlist.
 */
export const STORAGE_PURPOSE_RULES: Record<AssetPurpose, StoragePurposeRule> = {
  [AssetPurpose.ProgramCover]: {
    visibility: AssetVisibility.Public,
    acceptedMimeTypes: IMAGE_MIME_TYPES,
    maxSizeMb: 10,
    countsTowardQuota: true,
  },
  [AssetPurpose.StageCover]: {
    visibility: AssetVisibility.Public,
    acceptedMimeTypes: IMAGE_MIME_TYPES,
    maxSizeMb: 10,
    countsTowardQuota: true,
  },
  [AssetPurpose.OrgBranding]: {
    visibility: AssetVisibility.Public,
    acceptedMimeTypes: IMAGE_MIME_TYPES,
    maxSizeMb: 10,
    countsTowardQuota: false,
  },
  [AssetPurpose.SectionImage]: {
    visibility: AssetVisibility.Private,
    acceptedMimeTypes: [...IMAGE_MIME_TYPES, "image/gif"],
    maxSizeMb: 20,
    countsTowardQuota: true,
  },
  [AssetPurpose.SectionFile]: {
    visibility: AssetVisibility.Private,
    acceptedMimeTypes: [
      "application/pdf",
      ...OFFICE_MIME_TYPES,
      ...OPENDOCUMENT_MIME_TYPES,
      "text/plain",
      "text/csv",
      ...IMAGE_MIME_TYPES,
      "image/gif",
      "application/zip",
    ],
    maxSizeMb: null,
    countsTowardQuota: true,
  },
  [AssetPurpose.LinkPreview]: {
    visibility: AssetVisibility.Private,
    acceptedMimeTypes: IMAGE_MIME_TYPES,
    maxSizeMb: 5,
    countsTowardQuota: true,
  },
  [AssetPurpose.Submission]: {
    visibility: AssetVisibility.Private,
    // Accepted types/size for this purpose come from the SectionUpload
    // config at request time, not from a static rule.
    acceptedMimeTypes: [],
    maxSizeMb: null,
    countsTowardQuota: true,
  },
  // Not yet wired to any upload flow (no builder UI, no fixed rule).
  [AssetPurpose.PackageSource]: {
    visibility: AssetVisibility.Private,
    acceptedMimeTypes: [],
    maxSizeMb: null,
    countsTowardQuota: true,
  },
  [AssetPurpose.UserAvatar]: {
    visibility: AssetVisibility.Public,
    acceptedMimeTypes: IMAGE_MIME_TYPES,
    maxSizeMb: 5,
    countsTowardQuota: false,
  },
};

/**
 * Effective size ceiling for a purpose, capped by the organization's plan.
 */
export function effectiveMaxSizeMb(
  baseMaxSizeMb: Nullable<number>,
  planMaxFileMb: number,
): number {
  if (baseMaxSizeMb === null) return planMaxFileMb;
  return Math.min(baseMaxSizeMb, planMaxFileMb);
}

export function isMimeTypeAccepted(
  purpose: AssetPurpose,
  mimeType: string,
): boolean {
  return STORAGE_PURPOSE_RULES[purpose].acceptedMimeTypes.includes(mimeType);
}
