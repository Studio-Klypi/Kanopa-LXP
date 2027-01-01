<script setup lang="ts">
import { GripVertical } from '@lucide/vue';
import type { Language, Nullable, Translation } from '@kanopa/types';
import { useDraggable } from '@kanopa/dnd';
import TaskItemConfig from '~/components/program/sections/config/tasklist/TaskItemConfig.vue';

const props = defineProps<{
  index: number;
  groupId: string;
  showPlaceholderBefore: boolean;
  open: boolean;
  lang: Language;
  required: boolean;
  task: {
    lineageId?: string | null;
    label: Translation;
    description?: Nullable<Translation>;
  };
}>();
defineEmits<{
  'update:open': [boolean];
  'update:required': [number];
  'remove': [number];
}>();

const itemEl = ref<HTMLElement | null>(null);
const handleEl = ref<HTMLElement | null>(null);

const { isDragging } = useDraggable(itemEl, {
  groupId: props.groupId,
  item: () => props.task,
  source: () => ({ containerId: 'tasks', index: props.index }),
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
      class="h-0.5 rounded-full bg-primary mb-2"
    />

    <div class="flex items-center gap-3">
      <span
        ref="handleEl"
        class="shrink-0 cursor-grab"
      >
        <GripVertical class="size-3.5 text-muted-foreground" />
      </span>

      <UiCheckbox disabled />

      <TaskItemConfig
        v-if="open"
        :lang="lang"
        :index="index"
        :required="required"
        @update:required="$emit('update:required', $event)"
        @validate="$emit('update:open', false)"
        @remove="$emit('remove', index)"
      />
      <div
        v-else
        class="flex-1 flex items-center justify-between gap-4"
      >
        <div
          class="flex-1 flex flex-col"
          @click="$emit('update:open', true)"
        >
          <p class="font-medium">
            {{ task.label[lang] || "??" }}
          </p>
          <p
            v-if="isFilled(task.description?.[lang])"
            class="text-sm text-muted-foreground"
          >
            {{ task.description?.[lang] }}
          </p>
        </div>

        <UiBadge
          :variant="required ? 'default' : 'secondary'"
          class="cursor-pointer"
          @click="$emit('update:required', index)"
        >
          {{ $t(`common.labels.${required ? "required" : "optional"}`) }}
        </UiBadge>
      </div>
    </div>
  </div>
</template>
