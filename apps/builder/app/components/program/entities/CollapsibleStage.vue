<script setup lang="ts">
import { ChevronDown, ChevronUp, GripVertical, Plus } from '@lucide/vue';
import type { Content, Stage } from '@kanopa/types';
import { useDraggable, useDropContainer, type DragDropResult } from '@kanopa/dnd';
import AddContentDialog from '~/components/program/dialogs/AddContentDialog.vue';
import ContentListItem from '~/components/program/entities/ContentListItem.vue';

const props = defineProps<{
  stage: Stage;
  index: number;
  groupId: string;
  showPlaceholderBefore: boolean;
}>();

const { lang } = storeToRefs(useProgram());
const store = useProgram();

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
        class="flex items-center gap-2"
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
          <p class="text-xs text-muted-foreground leading-none">Libre</p>
        </div>
        <UiCollapsibleTrigger
          class="[&>svg]:size-4 [&>svg]:text-muted-foreground"
          @click.prevent.stop
        >
          <ChevronUp v-if="open" />
          <ChevronDown v-else />
        </UiCollapsibleTrigger>
      </NuxtLink>

      <UiCollapsibleContent>
        <div class="flex flex-col gap-0.5 pt-2">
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
