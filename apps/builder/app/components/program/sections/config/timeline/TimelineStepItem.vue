<script setup lang="ts">
import { GripVertical } from '@lucide/vue';
import type { Asset, Language, Nullable, Translation } from '@kanopa/types';
import { useDraggable } from '@kanopa/dnd';
import TimelineItemConfig from '~/components/program/sections/config/timeline/TimelineItemConfig.vue';

const props = defineProps<{
  index: number;
  count: number;
  groupId: string;
  showPlaceholderBefore: boolean;
  open: boolean;
  lang: Language;
  asset?: Nullable<Asset>;
  item: {
    lineageId?: string | null;
    label: Translation;
    title: Translation;
    body?: Nullable<Translation>;
  };
}>();
defineEmits<{
  'update:open': [boolean];
  'remove': [number];
}>();

const itemEl = ref<HTMLElement | null>(null);
const handleEl = ref<HTMLElement | null>(null);

const { isDragging } = useDraggable(itemEl, {
  groupId: props.groupId,
  item: () => props.item,
  source: () => ({ containerId: 'items', index: props.index }),
  dragHandle: handleEl,
});
</script>

<template>
  <div
    ref="itemEl"
    :class="{ 'opacity-40': isDragging }"
  >
    <div
      v-if="showPlaceholderBefore"
      data-dnd-ignore="true"
      class="h-0.5 rounded-full bg-primary mb-1"
    />

    <div class="flex gap-3">
      <div
        class="shrink-0 flex flex-col items-center gap-1 text-muted"
        :class="{ 'text-primary': open }"
      >
        <span
          ref="handleEl"
          class="cursor-grab"
        >
          <GripVertical class="size-3" />
        </span>
        <span
          class="size-3 rounded-full bg-current"
          @click="$emit('update:open', !open)"
        />
        <hr
          v-if="index < count - 1"
          class="w-0.5 flex-1 bg-current"
        >
      </div>

      <div class="flex-1 flex flex-col pb-2">
        <TimelineItemConfig
          v-if="open"
          :lang
          :index
          :asset="asset"
          @validate="$emit('update:open', false)"
          @remove="$emit('remove', index)"
        />
        <div
          v-else
          class="flex flex-col"
          @click="$emit('update:open', true)"
        >
          <p class="text-xs text-muted-foreground mb-1">
            {{ item.label[lang] || "??" }}
          </p>
          <p class="font-medium">
            {{ item.title[lang] || "??" }}
          </p>
          <p v-if="isFilled(item.body?.[lang])">
            {{ item.body?.[lang] }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
