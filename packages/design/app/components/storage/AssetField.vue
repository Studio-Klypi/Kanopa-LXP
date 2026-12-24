<script setup lang="ts">
import type { Asset } from '@kanopa/types';
import { AssetPurpose, OrganizationRole, StringUtils } from '@kanopa/types';
import { CloudUpload, RefreshCw, Trash, TriangleAlert } from '@lucide/vue';
import type { DropZoneFile } from '~/components/ui/drop-zone';
import type { HTMLAttributes, StyleValue } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: string | null;
    asset?: Asset | null;
    purpose: AssetPurpose;
    disabled?: boolean;
    variant?: 'default' | 'avatar';
    size?: string;
    label?: string;
    fallbackClass?: HTMLAttributes['class'];
    fallbackStyle?: StyleValue;
  }>(),
  {
    asset: null,
    disabled: false,
    variant: 'default',
    size: 'size-16',
  },
);

const emit = defineEmits<{
  'update:modelValue': [string | null];
  'update:asset': [Asset | null];
}>();

const upload = useAssetUpload(props.purpose);
const organization = useActiveOrganization();
const isAdmin = hasRole(OrganizationRole.Administrator);

const currentAsset = computed(() => upload.asset.value ?? props.asset);
const isBusy = computed(() => upload.status.value === 'uploading' || upload.status.value === 'verifying');
const isImage = computed(() => currentAsset.value?.mimeType.startsWith('image/') ?? false);

const errorMessage = computed(() => {
  if (!upload.error.value) return null;
  return $t(upload.error.value.messageKey, {
    maxSize: upload.error.value.maxSizeMb ? `${upload.error.value.maxSizeMb} Mo` : '',
  });
});
const isQuotaExceeded = computed(() => upload.error.value?.code === 'STORAGE_QUOTA_EXCEEDED');

function adminLink(path: string) {
  const base = StringUtils.replace(useRuntimeConfig().public.apps.admin, { alias: organization.value.alias });
  return `${base}${path}`;
}

async function onDrop(files: DropZoneFile[] | File[]) {
  const file = (files as (File | DropZoneFile)[])[0];
  if (!file) return;

  const raw = file instanceof File ? file : file.file;
  const result = await upload.upload(raw);
  if (result) {
    emit('update:modelValue', result.id);
    emit('update:asset', result);
  }
}

function handleRemove() {
  upload.reset();
  emit('update:modelValue', null);
  emit('update:asset', null);
}
</script>

<template>
  <UiDropZone
    :accept="upload.accept"
    :disabled="disabled || isBusy"
    @drop="onDrop"
    v-slot="{ openDialog, isDragging }"
  >
    <div
      v-if="variant === 'avatar'"
      class="flex flex-col gap-2"
    >
      <div class="flex items-center gap-3">
        <UiAvatar :class="size">
          <UiAvatarImage
            v-if="currentAsset?.url"
            :src="currentAsset.url"
          />
          <UiAvatarFallback
            :class="fallbackClass"
            :style="fallbackStyle"
          >
            <slot name="fallback" />
          </UiAvatarFallback>
        </UiAvatar>

        <div
          v-if="isBusy"
          class="flex items-center gap-2"
        >
          <UiProgress
            variant="circular"
            :model-value="upload.progress.value"
            class="size-6"
          />
          <span class="text-sm text-muted-foreground">
            {{ upload.status.value === 'uploading' ? $t('common.asset-field.uploading') : $t('common.asset-field.verifying') }}
          </span>
          <UiButton
            v-if="upload.status.value === 'uploading'"
            type="button"
            size="xs"
            variant="ghost"
            @click="upload.cancel()"
          >
            {{ $t('common.asset-field.cancel') }}
          </UiButton>
        </div>

        <template v-else>
          <UiButton
            type="button"
            variant="outline"
            :disabled="disabled"
            :data-dragging="isDragging || undefined"
            class="data-[dragging]:bg-accent/50"
            @click="openDialog"
          >
            <RefreshCw v-if="currentAsset" />
            <CloudUpload v-else />
            {{ label ?? (currentAsset ? $t('common.asset-field.replace') : $t('common.asset-field.upload')) }}
          </UiButton>
          <UiButton
            v-if="currentAsset"
            type="button"
            variant="softDestructive"
            :disabled="disabled"
            @click="handleRemove"
          >
            <Trash />
            {{ $t('common.asset-field.remove') }}
          </UiButton>
        </template>
      </div>

      <UiAlert
        v-if="upload.error.value"
        variant="destructive"
        class="max-w-xs"
      >
        <TriangleAlert />
        <UiAlertDescription>
          {{ errorMessage }}

          <div
            v-if="isQuotaExceeded"
            class="mt-2 flex items-center gap-3"
          >
            <template v-if="isAdmin">
              <a
                class="underline"
                :href="adminLink('/settings/data')"
              >{{ $t('common.asset-field.quota-full.view-usage') }}</a>
              <a
                class="underline"
                :href="adminLink('/settings/billing')"
              >{{ $t('common.asset-field.quota-full.change-plan') }}</a>
            </template>
            <span v-else>{{ $t('common.asset-field.quota-full.notify-admin') }}</span>
          </div>
        </UiAlertDescription>
      </UiAlert>
    </div>

    <div
      v-else
      class="flex flex-col gap-2"
    >
      <div
        v-if="currentAsset && !isBusy"
        class="flex flex-col gap-2"
      >
        <div
          v-if="isImage"
          class="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted"
        >
          <img
            :src="currentAsset.url ?? ''"
            :alt="currentAsset.originalName"
            class="size-full object-cover"
          >
        </div>
        <UiFilePreview
          v-else
          :file="{ name: currentAsset.originalName, size: currentAsset.size, type: currentAsset.mimeType }"
        />

        <div class="flex gap-2">
          <UiButton
            type="button"
            size="sm"
            variant="outline"
            :disabled="disabled"
            @click="openDialog"
          >
            <RefreshCw />
            {{ $t('common.asset-field.replace') }}
          </UiButton>
          <UiButton
            type="button"
            size="sm"
            variant="softDestructive"
            :disabled="disabled"
            @click="handleRemove"
          >
            <Trash />
            {{ $t('common.asset-field.remove') }}
          </UiButton>
        </div>
      </div>

      <div
        v-else-if="isBusy"
        class="flex flex-col gap-2 rounded-lg border p-3"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm text-muted-foreground">
            {{ upload.status.value === 'uploading' ? $t('common.asset-field.uploading') : $t('common.asset-field.verifying') }}
          </span>
          <UiButton
            v-if="upload.status.value === 'uploading'"
            type="button"
            size="xs"
            variant="ghost"
            @click="upload.cancel()"
          >
            {{ $t('common.asset-field.cancel') }}
          </UiButton>
        </div>
        <UiProgress
          v-if="upload.status.value === 'uploading'"
          :model-value="upload.progress.value"
        />
      </div>

      <template v-else>
        <UiButton
          type="button"
          variant="dashed"
          :disabled="disabled"
          :data-dragging="isDragging || undefined"
          class="h-24 w-full flex-col gap-1 data-[dragging]:bg-accent/50"
          @click="openDialog"
        >
          <CloudUpload />
          <span class="text-sm">{{ $t('common.asset-field.empty.hint') }}</span>
        </UiButton>

        <UiAlert
          v-if="upload.error.value"
          variant="destructive"
        >
          <TriangleAlert />
          <UiAlertDescription>
            {{ errorMessage }}

            <div
              v-if="isQuotaExceeded"
              class="mt-2 flex items-center gap-3"
            >
              <template v-if="isAdmin">
                <a
                  class="underline"
                  :href="adminLink('/settings/data')"
                >{{ $t('common.asset-field.quota-full.view-usage') }}</a>
                <a
                  class="underline"
                  :href="adminLink('/settings/billing')"
                >{{ $t('common.asset-field.quota-full.change-plan') }}</a>
              </template>
              <span v-else>{{ $t('common.asset-field.quota-full.notify-admin') }}</span>
            </div>
          </UiAlertDescription>
        </UiAlert>
      </template>
    </div>
  </UiDropZone>
</template>
