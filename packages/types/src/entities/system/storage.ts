import { AssetPurpose } from "./asset.js";

export enum StorageErrorCode {
  InvalidType = "STORAGE_INVALID_TYPE",
  TooLarge = "STORAGE_TOO_LARGE",
  QuotaExceeded = "STORAGE_QUOTA_EXCEEDED",
  VerificationFailed = "STORAGE_VERIFICATION_FAILED",
  StillReferenced = "STORAGE_STILL_REFERENCED",
}

export interface CreateAssetUploadPayload {
  purpose: AssetPurpose;
  fileName: string;
  mimeType: string;
  size: number;
}

export interface CreateAssetUploadResult {
  assetId: string;
  uploadUrl: string;
  headers: Record<string, string>;
  expiresAt: Date;
}

export interface OrganizationStorageBreakdown {
  purpose: AssetPurpose;
  bytes: number;
  count: number;
}

export interface OrganizationStorageSummary {
  usedBytes: number;
  limitBytes: number;
  maxFileBytes: number;
  breakdown: OrganizationStorageBreakdown[];
}
