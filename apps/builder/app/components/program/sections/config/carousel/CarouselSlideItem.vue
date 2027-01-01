<script setup lang="ts">
import { GripVertical, Type } from '@lucide/vue';
import type { Asset, Language, Nullable, Translation } from '@kanopa/types';
import { useDraggable } from '@kanopa/dnd';

const props = defineProps<{
  index: number;
  groupId: string;
  showPlaceholderBefore: boolean;
  selected: boolean;
  lang: Language;
  asset?: Nullable<Asset>;
  slide: {
    lineageId?: string | null;
    alt?: Nullable<Translation>;
    title?: Nullable<Translation>;
  };
}>();
defineEmits<{
  select: [number];
}>();

const itemEl = ref<HTMLElement | null>(null);
const handleEl = ref<HTMLElement | null>(null);

const { isDragging } = useDraggable(itemEl, {
  groupId: props.groupId,
  item: () => props.slide,
  source: () => ({ containerId: 'slides', index: props.index }),
  dragHandle: handleEl,
});
</script>

<template>
  <div
    ref="itemEl"
    class="relative flex flex-col gap-2 rounded-md"
    :class="{ 'opacity-40': isDragging }"
  >
    <div
      v-if="showPlaceholderBefore"
      data-dnd-ignore="true"
      class="absolute inset-y-0 -left-1.5 w-0.5 rounded-full bg-primary"
    />

    <div
      class="outline-offset-2 w-full aspect-video rounded-md overflow-hidden cursor-pointer"
      :class="{ 'outline outline-primary': selected }"
      @click="$emit('select', index)"
    >
      <div
        class="relative aspect-video w-full bg-muted grid place-items-center [&>svg]:size-4 [&>svg]:text-muted-foreground"
      >
        <span
          ref="handleEl"
          class="absolute top-1.5 left-1.5 p-1 rounded-md bg-background/80 cursor-grab"
          @click.stop
        >
          <GripVertical class="size-3.5 text-muted-foreground" />
        </span>

        <img
          v-if="asset?.url"
          :src="asset.url"
          :alt="slide.alt?.[lang] ?? ''"
          class="size-full object-cover"
        >
        <Type v-else />
      </div>
    </div>
    <p
      class="text-xs text-muted-foreground cursor-pointer"
      @click="$emit('select', index)"
    >
      {{ index + 1 }}. {{ slide.title?.[lang] || "" }}
    </p>
  </div>
</template>
