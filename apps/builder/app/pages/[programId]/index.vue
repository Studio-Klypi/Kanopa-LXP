<script setup lang="ts">
import type { Nullable, ProgramVersion, Stage } from '@kanopa/types';
import { Plus } from '@lucide/vue';
import { useDropContainer, type DragDropResult } from '@kanopa/dnd';
import AddStageDialog from '~/components/program/dialogs/AddStageDialog.vue';
import CollapsibleStage from '~/components/program/entities/CollapsibleStage.vue';
import SectionExtendedConfig from '~/components/program/sections/SectionExtendedConfig.vue';
import StageConfig from '~/components/program/config/StageConfig.vue';
import ContentConfig from '~/components/program/config/ContentConfig.vue';

const addStageOpen = ref<boolean>(false);

const store = useProgram();
const program = useActiveProgram();
const stages = computed(
  () => (program.value.draftVersion! as ProgramVersion).stages,
);

const stagesGroupId = `program-${program.value.id}-stages`;
const stagesEl = ref<HTMLElement | null>(null);
const { insertionIndex: stageInsertionIndex } = useDropContainer<Stage>(
  stagesEl,
  {
    groupId: stagesGroupId,
    containerId: 'stages',
    axis: 'vertical',
    onDrop: (result: DragDropResult<Stage>) => {
      if (!result.to) return;
      const toIndex
        = result.from.index < result.to.index
          ? result.to.index - 1
          : result.to.index;
      store.moveStage(result.item.id, toIndex);
    },
  },
);

const sectionId = ref<Nullable<string>>((useRoute().query.s as string) ?? null);
const stage = computed(() => {
  const stageId = useRoute().params.stageId as string | undefined;
  if (!stageId) return null;
  return stages.value.find(s => s.id === stageId) ?? null;
});
const content = computed(() => {
  const contentId = useRoute().params.contentId as string | undefined;
  if (!contentId || !stage.value) return null;
  return stage.value.contents.find(c => c.id === contentId) ?? null;
});
const section = computed(() => {
  if (!sectionId.value || !content.value) return null;
  return content.value.sections.find(s => s.id === sectionId.value) ?? null;
});

watch(section, (value, oldValue) => {
  if (!oldValue) return;
  if (value) return;
  if (!sectionId.value) return;
  if (sectionId.value !== oldValue.id) return;

  sectionId.value = null;
});
watch(
  sectionId,
  (value) => {
    navigateTo({
      query: {
        ...useRoute().query,
        s: value ?? undefined,
      },
      replace: true,
    });
  },
  { immediate: true },
);

provide('sectionId', sectionId);
provide('stage', stage);
provide('content', content);
provide('section', section);
</script>

<template>
  <UiPage class="flex-row overflow-hidden">
    <nav
      class="shrink-0 bg-background w-full max-w-2xs border-r overflow-y-auto p-4 pt-0 flex flex-col gap-2"
    >
      <header
        class="sticky top-0 flex items-center justify-between pt-4 pb-2 bg-background"
      >
        <p class="text-sm font-medium uppercase text-muted-foreground">
          {{ $t("program.structure.label") }}
        </p>

        <AddStageDialog v-model:open="addStageOpen">
          <UiButton
            variant="outline"
            size="icon-sm"
          >
            <Plus />
          </UiButton>
        </AddStageDialog>
      </header>

      <main
        ref="stagesEl"
        class="flex flex-col gap-6"
      >
        <template v-if="stages.length">
          <CollapsibleStage
            v-for="(stage, index) in stages"
            :key="stage.id"
            :stage
            :index
            :group-id="stagesGroupId"
            :show-placeholder-before="stageInsertionIndex === index"
          />
          <div
            v-if="stageInsertionIndex === stages.length"
            data-dnd-ignore="true"
            class="h-0.5 rounded-full bg-primary"
          />
        </template>
        <UiEmpty v-else>
          <UiEmptyHeader>
            <UiEmptyTitle>
              {{ $t("program.structure.empty.title") }}
            </UiEmptyTitle>
            <UiEmptyDescription>
              {{ $t("program.structure.empty.description") }}
            </UiEmptyDescription>
          </UiEmptyHeader>

          <UiEmptyContent>
            <UiButton
              variant="outline"
              size="sm"
              @click="() => (addStageOpen = true)"
            >
              <Plus />
              {{ $t("common.buttons.add.stage") }}
            </UiButton>
          </UiEmptyContent>
        </UiEmpty>
      </main>
    </nav>

    <main class="min-h-0 flex flex-col flex-1 overflow-y-auto p-4">
      <NuxtPage />
    </main>

    <aside
      v-if="stage"
      class="shrink-0 w-full max-w-xs bg-background border-l p-4 overflow-y-auto"
    >
      <template v-if="content">
        <SectionExtendedConfig
          v-if="sectionId"
          :key="sectionId"
        />
        <ContentConfig
          v-else
          :key="content.id"
        />
      </template>
      <StageConfig
        v-else
        :key="stage.id"
      />
    </aside>
  </UiPage>
</template>
