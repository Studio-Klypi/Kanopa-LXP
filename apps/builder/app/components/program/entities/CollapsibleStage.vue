<script setup lang="ts">
import {
  Calendar,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Lock,
  Plus,
} from '@lucide/vue';
import type { Content, Stage, UnlockCondition } from '@kanopa/types';
import { UnlockConditionType } from '@kanopa/types';
import {
  type DragDropResult,
  useDraggable,
  useDropContainer,
} from '@kanopa/dnd';
import AddContentDialog from '~/components/program/dialogs/AddContentDialog.vue';
import ContentListItem from '~/components/program/entities/ContentListItem.vue';

const props = defineProps<{
  stage: Stage;
  index: number;
  groupId: string;
  showPlaceholderBefore: boolean;
}>();

const store = useProgram();
const { lang } = storeToRefs(store);

const conditions = computed(() =>
  (store.program?.draftVersion.conditions ?? []).filter(
    c => c.stage?.id === props.stage.id,
  ),
);
const relative = computed(
  () =>
    conditions.value.find(c => c.type === UnlockConditionType.RelativeDays)
    ?? null,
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

const { isDragging } = useDraggable<Stage>(itemEl, {
  groupId: props.groupId,
  item: () => props.stage,
  source: () => ({ containerId: 'stages', index: props.index }),
  dragHandle: handleEl,
});

const contentsGroupId = `program-${useActiveProgram().value.id}-contents`;
const contentsEl = ref<HTMLElement | null>(null);
const { insertionIndex: contentInsertionIndex } = useDropContainer<Content>(
  contentsEl,
  {
    groupId: contentsGroupId,
    containerId: props.stage.id,
    axis: 'vertical',
    onDrop: (result: DragDropResult<Content>) => {
      if (!result.to) return;
      const sameContainer = result.from.containerId === result.to.containerId;
      const toIndex
        = sameContainer && result.from.index < result.to.index
          ? result.to.index - 1
          : result.to.index;
      store.moveContent(
        result.from.containerId,
        result.item.id,
        result.to.containerId,
        toIndex,
      );
    },
  },
);
</script>

<template>
  <div
    ref="itemEl"
    class="flex flex-col gap-0.5"
    :class="{ 'opacity-40': isDragging }"
  >
    <div
      v-if="showPlaceholderBefore"
      data-dnd-ignore="true"
      class="h-0.5 rounded-full bg-primary mb-0.5"
    />

    <UiCollapsible
      v-slot="{ open }"
      default-open
    >
      <NuxtLink
        :to="useProgramLink(`/stages/${stage.id}`).value"
        draggable="false"
        class="flex items-center gap-2 py-2 px-2 -mx-2 rounded-md"
        exact-active-class="bg-primary/15 text-primary"
      >
        <span
          ref="handleEl"
          class="shrink-0 cursor-grab"
        >
          <GripVertical class="size-3.5 text-muted-foreground" />
        </span>
        <div class="flex-1 overflow-hidden">
          <p class="text-sm flex-1 truncate">
            {{ stage.title[lang] || "??" }}
          </p>
          <p
            v-if="isFilled(stage.description?.[lang])"
            class="text-xs text-muted-foreground leading-none truncate"
          >
            {{ stage.description[lang] }}
          </p>
        </div>

        <UiPopover v-if="conditions.length">
          <UiPopoverTrigger as-child>
            <span
              class="shrink-0 text-muted-foreground"
              @click.prevent.stop
            >
              <Lock class="size-3.5" />
            </span>
          </UiPopoverTrigger>

          <UiPopoverContent
            align="end"
            class="w-72 p-0"
          >
            <header class="p-3 border-b">
              <p class="text-sm font-medium">
                {{ $t("program.conditions.popover.heading") }}
              </p>
            </header>

            <ul class="flex flex-col gap-0.5 p-2">
              <li
                v-if="relative"
                class="flex items-center gap-2 text-sm text-muted-foreground px-1 py-0.5"
              >
                <Calendar class="size-3.5 shrink-0" />
                {{
                  $t("program.conditions.popover.relative-days", {
                    days: relative.days ?? 0,
                  })
                }}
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

        <UiCollapsibleTrigger
          class="[&>svg]:size-4 [&>svg]:text-muted-foreground"
          @click.prevent.stop
        >
          <ChevronUp v-if="open" />
          <ChevronDown v-else />
        </UiCollapsibleTrigger>
      </NuxtLink>

      <UiCollapsibleContent>
        <div class="flex flex-col gap-0.5 pt-0.5">
          <div
            ref="contentsEl"
            class="flex flex-col gap-0.5"
          >
            <ContentListItem
              v-for="(content, contentIndex) in stage.contents"
              :key="content.id"
              :stage-id="stage.id"
              :content
              :index="contentIndex"
              :group-id="contentsGroupId"
              :show-placeholder-before="contentInsertionIndex === contentIndex"
            />
            <div
              v-if="contentInsertionIndex === stage.contents.length"
              data-dnd-ignore="true"
              class="h-0.5 rounded-full bg-primary"
            />
          </div>

          <AddContentDialog :stage-id="stage.id">
            <UiButton
              variant="link"
              size="sm"
              class="justify-start pl-2!"
            >
              <Plus />
              {{ $t("common.buttons.add.content") }}
            </UiButton>
          </AddContentDialog>
        </div>
      </UiCollapsibleContent>
    </UiCollapsible>
  </div>
</template>
