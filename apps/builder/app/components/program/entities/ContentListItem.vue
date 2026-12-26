<script setup lang="ts">
import { GripVertical } from '@lucide/vue';
import type { Content } from '@kanopa/types';
import { useDraggable } from '@kanopa/dnd';

const props = defineProps<{
  stageId: string;
  content: Content;
  index: number;
  groupId: string;
  showPlaceholderBefore: boolean;
}>();

const { lang } = storeToRefs(useProgram());

const itemEl = ref<HTMLElement | null>(null);
const handleEl = ref<HTMLElement | null>(null);

const { isDragging } = useDraggable<Content>(itemEl, {
  groupId: props.groupId,
  item: () => props.content,
  source: () => ({ containerId: props.stageId, index: props.index }),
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
      class="h-0.5 rounded-full bg-primary mb-0.5"
    />

    <UiButton
      variant="ghost"
      size="sm"
      class="justify-start pl-2 gap-1.5 w-full"
      as-child
    >
      <NuxtLink
        :to="useProgramLink(`/stages/${stageId}/contents/${content.id}`).value"
        draggable="false"
        active-class="bg-primary/15 text-primary"
      >
        <span
          ref="handleEl"
          class="shrink-0 cursor-grab"
        >
          <GripVertical class="size-3 text-muted-foreground" />
        </span>
        <span class="truncate">{{ content.title[lang] || "??" }}</span>
      </NuxtLink>
    </UiButton>
  </div>
</template>
