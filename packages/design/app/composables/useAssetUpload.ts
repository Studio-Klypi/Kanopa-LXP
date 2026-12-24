import type { ApiResponse, Asset, CreateAssetUploadPayload, CreateAssetUploadResult } from '@kanopa/types';
import { AssetPurpose, effectiveMaxSizeMb, EntitlementKey, STORAGE_PURPOSE_RULES, StorageErrorCode } from '@kanopa/types';

export type AssetUploadStatus = 'idle' | 'uploading' | 'verifying' | 'ready' | 'error';

export interface AssetUploadError {
  code?: string;
  messageKey: string;
  maxSizeMb?: number;
  usedBytes?: number;
  limitBytes?: number;
}

export default function useAssetUpload(purpose: AssetPurpose) {
  const rule = STORAGE_PURPOSE_RULES[purpose];
  const planMaxFileMb = useOrganizationEntitlement<number>(EntitlementKey.StorageMaxFileMb);
  const maxSizeMb = computed(() => effectiveMaxSizeMb(rule.maxSizeMb, planMaxFileMb.value));

  const status = ref<AssetUploadStatus>('idle');
  const progress = ref(0);
  const error = ref<AssetUploadError | null>(null);
  const asset = ref<Asset | null>(null);

  let xhr: XMLHttpRequest | null = null;

  function toUploadError(e: unknown): AssetUploadError {
    const data = (e as { data?: Record<string, unknown> })?.data;
    const code = data?.code as string | undefined;

    switch (code) {
      case StorageErrorCode.InvalidType:
        return { code, messageKey: 'common.asset-field.errors.invalid-type' };
      case StorageErrorCode.TooLarge:
        return { code, messageKey: 'common.asset-field.errors.too-large', maxSizeMb: data?.maxSizeMb as number };
      case StorageErrorCode.QuotaExceeded:
        return {
          code,
          messageKey: 'common.asset-field.errors.quota-exceeded',
          usedBytes: data?.usedBytes as number,
          limitBytes: data?.limitBytes as number,
        };
      case StorageErrorCode.VerificationFailed:
        return { code, messageKey: 'common.asset-field.errors.verification-failed' };
      default:
        return { messageKey: 'common.asset-field.errors.generic' };
    }
  }

  function putFile(uploadUrl: string, file: File, headers: Record<string, string>) {
    return new Promise<void>((resolve, reject) => {
      xhr = new XMLHttpRequest();
      xhr.open('PUT', uploadUrl);
      Object.entries(headers).forEach(([name, value]) => xhr!.setRequestHeader(name, value));

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) progress.value = Math.round((e.loaded / e.total) * 100);
      };
      xhr.onload = () => {
        if (xhr!.status >= 200 && xhr!.status < 300) resolve();
        else reject(new Error('upload-failed'));
      };
      xhr.onerror = () => reject(new Error('upload-failed'));
      xhr.onabort = () => reject(new Error('aborted'));
      xhr.send(file);
    });
  }

  async function upload(file: File): Promise<Asset | null> {
    status.value = 'uploading';
    progress.value = 0;
    error.value = null;
    asset.value = null;

    if (rule.acceptedMimeTypes.length > 0 && !rule.acceptedMimeTypes.includes(file.type)) {
      error.value = { messageKey: 'common.asset-field.errors.invalid-type' };
      status.value = 'error';
      return null;
    }
    if (file.size > maxSizeMb.value * 1024 * 1024) {
      error.value = { messageKey: 'common.asset-field.errors.too-large', maxSizeMb: maxSizeMb.value };
      status.value = 'error';
      return null;
    }

    try {
      const apiUrl = useRuntimeConfig().public.api.url;

      const created = await $fetch<ApiResponse<CreateAssetUploadResult>>(
        `${apiUrl}/storage/uploads`,
        {
          method: 'POST',
          ...useApiOptions({
            body: {
              purpose,
              fileName: file.name,
              mimeType: file.type,
              size: file.size,
            } satisfies CreateAssetUploadPayload,
          }),
        },
      );

      await putFile(created.data.uploadUrl, file, created.data.headers);

      status.value = 'verifying';
      const completed = await $fetch<ApiResponse<Asset>>(
        `${apiUrl}/storage/assets/${created.data.assetId}/complete`,
        { method: 'POST', ...useApiOptions() },
      );

      asset.value = completed.data;
      status.value = 'ready';
      return completed.data;
    }
    catch (e) {
      if (e instanceof Error && e.message === 'aborted') {
        status.value = 'idle';
        return null;
      }

      error.value = toUploadError(e);
      status.value = 'error';
      return null;
    }
    finally {
      xhr = null;
    }
  }

  function cancel() {
    xhr?.abort();
  }

  function reset() {
    status.value = 'idle';
    progress.value = 0;
    error.value = null;
    asset.value = null;
  }

  return {
    status,
    progress,
    error,
    asset,
    accept: rule.acceptedMimeTypes,
    maxSizeMb,
    upload,
    cancel,
    reset,
  };
}
