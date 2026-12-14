<script setup lang="ts">
import type { ProgramVersion } from '@kanopa/types';
import { Plus } from '@lucide/vue';
import AddStageDialog from '~/components/program/dialogs/AddStageDialog.vue';
import CollapsibleStage from '~/components/program/entities/CollapsibleStage.vue';

const addStageOpen = ref<boolean>(false);

const program = useActiveProgram();
const stages = computed(
  () => (program.value.draftVersion! as ProgramVersion).stages,
);
</script>

<template>
  <UiPage class="flex-row overflow-hidden">
    <nav
      class="bg-background w-full max-w-2xs border-r overflow-y-auto p-4 pt-0 flex flex-col gap-2"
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

      <main class="flex flex-col gap-6">
        <template v-if="stages.length">
          <CollapsibleStage
            v-for="stage in stages"
            :key="stage.id"
            :stage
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
  </UiPage>
</template>
