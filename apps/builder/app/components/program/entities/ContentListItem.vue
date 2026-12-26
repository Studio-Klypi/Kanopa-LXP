<script setup lang="ts">
import { Calendar, CheckCheck, GripVertical, Lock } from '@lucide/vue';
import type { Content, UnlockCondition } from '@kanopa/types';
import { UnlockConditionType } from '@kanopa/types';
import { useDraggable } from '@kanopa/dnd';

const props = defineProps<{
  stageId: string;
  content: Content;
  index: number;
  groupId: string;
  showPlaceholderBefore: boolean;
}>();

const store = useProgram();
const { lang } = storeToRefs(store);

const conditions = computed(() =>
  (store.program?.draftVersion.conditions ?? []).filter(
    c => c.content?.id === props.content.id,
  ),
);
const relative = computed(
  () => conditions.value.find(c => c.type === UnlockConditionType.RelativeDays) ?? null,
);
const completions = computed(() =>
  conditions.value.filter(c => c.type === UnlockConditionType.Completion),
);

function completionLabel(condition: UnlockCondition) {
  if (condition.requiredContent) {
    return $t('program.conditions.popover.completion.content', {
      title: condition.requiredContent.title[lang.value],
    });
  }
  return $t('program.conditions.popover.completion.stage', {
    title: condition.requiredStage!.title[lang.value],
  });
}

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
        <span class="truncate flex-1 text-left">{{ content.title[lang] || "??" }}</span>

        <UiPopover v-if="conditions.length">
          <UiPopoverTrigger as-child>
            <span
              class="shrink-0 text-muted-foreground"
              @click.prevent.stop
            >
              <Lock class="size-3" />
            </span>
          </UiPopoverTrigger>

          <UiPopoverContent
            align="end"
            class="w-72 p-0"
          >
            <header class="p-3 border-b">
              <p class="text-sm font-medium">
                {{ $t('program.conditions.popover.heading') }}
              </p>
            </header>

            <ul class="flex flex-col gap-0.5 p-2">
              <li
                v-if="relative"
                class="flex items-center gap-2 text-sm text-muted-foreground px-1 py-0.5"
              >
                <Calendar class="size-3.5 shrink-0" />
                {{ $t('program.conditions.popover.relative-days', { days: relative.days ?? 0 }) }}
              </li>
              <li
                v-for="condition in completions"
                :key="condition.id"
                class="flex items-center gap-2 text-sm text-muted-foreground px-1 py-0.5"
              >
                <CheckCheck class="size-3.5 shrink-0" />
                {{ completionLabel(condition) }}
              </li>
            </ul>
          </UiPopoverContent>
        </UiPopover>
      </NuxtLink>
    </UiButton>
  </div>
</template>
