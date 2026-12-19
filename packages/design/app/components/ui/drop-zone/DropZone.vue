<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { DropZoneFile } from '.';
import { BytesUtils } from '@kanopa/types';
import { useDropZone, useFileDialog } from '@vueuse/core';
import usePdfDocument from '~/composables/usePdfDocument';
import { cn } from '~/lib/utils';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: File | File[];
    multiple?: boolean;
    accept?: string[];
    maxSizeMb?: number;
    disabled?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    multiple: false,
    disabled: false,
  },
);

const emits = defineEmits<{
  (e: 'update:modelValue', payload: File | File[] | undefined): void;
  (e: 'drop', payload: File[]): void;
}>();

const rootRef = ref<HTMLElement>();
const rejectedFiles = ref<File[]>([]);
const previewUrls = ref(new Map<File, string>());

const normalizedFiles = computed<File[]>(() => {
  if (!props.modelValue) return [];
  return Array.isArray(props.modelValue)
    ? props.modelValue
    : [props.modelValue];
});

const slotFiles = computed<DropZoneFile[]>(() =>
  normalizedFiles.value.map(file => ({
    file,
    previewUrl: previewUrls.value.get(file),
    name: file.name,
    size: file.size,
    formattedSize: BytesUtils.format(file.size),
    extension: file.name.split('.').pop()?.toLowerCase() ?? '',
  })),
);

function isAccepted(file: File, accept?: string[]) {
  if (!accept?.length) return true;
  return accept.some((pattern) => {
    if (pattern.endsWith('/*'))
      return file.type.startsWith(pattern.slice(0, -1));
    if (pattern.startsWith('.'))
      return file.name.toLowerCase().endsWith(pattern.toLowerCase());
    return file.type === pattern;
  });
}

function isWithinSize(file: File, maxSizeMb?: number) {
  if (!maxSizeMb) return true;
  return file.size <= maxSizeMb * 1024 * 1024;
}

function commit(files: File[]) {
  if (props.disabled) return;

  const valid: File[] = [];
  const rejected: File[] = [];

  for (const file of files) {
    if (isAccepted(file, props.accept) && isWithinSize(file, props.maxSizeMb))
      valid.push(file);
    else rejected.push(file);
  }

  rejectedFiles.value = rejected;
  emits('drop', files);
  emits('update:modelValue', props.multiple ? valid : valid[0]);
}

const dropZoneTarget = computed(() =>
  props.disabled ? undefined : rootRef.value,
);

const { isOverDropZone } = useDropZone(dropZoneTarget, {
  multiple: props.multiple,
  onDrop: files => commit(files ?? []),
});

const { open: triggerFileDialog, onChange } = useFileDialog({
  multiple: props.multiple,
  accept: computed(() => props.accept?.join(',')),
});

function openDialog() {
  if (props.disabled) return;
  triggerFileDialog();
}

onChange(fileList => commit(fileList ? Array.from(fileList) : []));

watch(
  normalizedFiles,
  async (files) => {
    for (const [file, url] of previewUrls.value) {
      if (!files.includes(file)) {
        URL.revokeObjectURL(url);
        previewUrls.value.delete(file);
      }
    }

    for (const file of files) {
      if (previewUrls.value.has(file)) continue;

      if (file.type.startsWith('image/')) {
        previewUrls.value.set(file, URL.createObjectURL(file));
      }
      else if (file.type === 'application/pdf') {
        const dataUrl = await usePdfDocument().renderPageToDataUrl(file, 1);
        previewUrls.value.set(file, dataUrl);
      }
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  for (const url of previewUrls.value.values()) URL.revokeObjectURL(url);
});
</script>

<template>
  <div
    ref="rootRef"
    data-slot="drop-zone"
    :data-disabled="disabled || undefined"
    :class="cn('block', props.class)"
    v-bind="$attrs"
  >
    <slot
      :files="slotFiles"
      :rejected-files="rejectedFiles"
      :is-dragging="isOverDropZone"
      :disabled="disabled"
      :open-dialog="openDialog"
    >
      <p>{{ $t("common.drop-zone.hint") }}</p>
    </slot>
  </div>
</template>
