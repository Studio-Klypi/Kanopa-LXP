<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue';
import type { FilePreviewFile } from '.';
import { BytesUtils } from '@kanopa/types';
import { FileArchive, FileImage, FileMusic, FileSpreadsheet, FileText, FileVideoCamera, Presentation } from '@lucide/vue';
import { computed } from 'vue';
import { cn } from '~/lib/utils';

const ICONS_BY_EXTENSION: Record<string, Component> = {
  'pdf': FileText,
  'doc': FileText,
  'docx': FileText,
  'txt': FileText,
  'rtf': FileText,
  'odt': FileText,
  'png': FileImage,
  'jpg': FileImage,
  'jpeg': FileImage,
  'gif': FileImage,
  'webp': FileImage,
  'svg': FileImage,
  'bmp': FileImage,
  'xls': FileSpreadsheet,
  'xlsx': FileSpreadsheet,
  'csv': FileSpreadsheet,
  'ods': FileSpreadsheet,
  'ppt': Presentation,
  'pptx': Presentation,
  'odp': Presentation,
  'zip': FileArchive,
  'rar': FileArchive,
  '7z': FileArchive,
  'tar': FileArchive,
  'gz': FileArchive,
  'mp3': FileMusic,
  'wav': FileMusic,
  'ogg': FileMusic,
  'flac': FileMusic,
  'mp4': FileVideoCamera,
  'mov': FileVideoCamera,
  'avi': FileVideoCamera,
  'mkv': FileVideoCamera,
  'webm': FileVideoCamera,
};

const props = withDefaults(defineProps<{
  file: File | FilePreviewFile;
  showActions?: boolean;
  class?: HTMLAttributes['class'];
}>(), {
  showActions: false,
});

const extension = computed(() => props.file.name.split('.').pop()?.toLowerCase() ?? '');
const icon = computed(() => ICONS_BY_EXTENSION[extension.value]);
const formattedSize = computed(() => BytesUtils.format(props.file.size));
</script>

<template>
  <div
    data-slot="file-preview"
    :class="cn('bg-background flex items-center gap-3 rounded-xl border p-3', props.class)"
  >
    <div class="bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg">
      <component
        :is="icon"
        v-if="icon"
        class="text-muted-foreground size-5"
      />
      <span
        v-else
        class="text-muted-foreground text-xs font-medium"
      >{{ extension.toUpperCase() }}</span>
    </div>

    <div class="flex min-w-0 flex-1 flex-col">
      <span
        :title="file.name"
        class="truncate text-sm font-medium"
      >{{ file.name }}</span>
      <span class="text-muted-foreground text-xs">{{ formattedSize }}</span>
    </div>

    <div
      v-if="showActions"
      class="flex shrink-0 items-center gap-1"
    >
      <slot name="actions" />
    </div>
  </div>
</template>
