<script setup lang="ts">
import { Folder, Plus } from '@lucide/vue';
import ProgramCard from '~/components/programs/ProgramCard.vue';
import ProgramDialog from '~/components/programs/dialogs/ProgramDialog.vue';

const store = usePrograms();
const { programs, loading } = storeToRefs(store);

store.list();
</script>

<template>
  <UiPage
    name="programs.list"
    class="gap-8"
  >
    <header class="flex items-center justify-between">
      <h1 class="text-4xl font-semibold">
        {{ $t("programs.list.title") }}
      </h1>

      <ProgramDialog trigger>
        <UiButton>
          <Plus />
          {{ $t("common.buttons.new.program") }}
        </UiButton>
      </ProgramDialog>
    </header>

    <main
      class="flex flex-col gap-4"
      :class="{
        'grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))]':
          programs.length > 0 || loading.list,
      }"
    >
      <template v-if="programs.length > 0">
        <ProgramCard
          v-for="program in programs"
          :key="program.id"
          :program
        />
      </template>
      <template v-else-if="loading.list">
        <ProgramCard
          v-for="i in 4"
          :key="i"
        />
      </template>
      <template v-else>
        <UiEmpty>
          <UiEmptyHeader>
            <UiEmptyMedia variant="icon">
              <Folder />
            </UiEmptyMedia>
            <UiEmptyTitle>
              {{ $t("programs.list.empty.title") }}
            </UiEmptyTitle>
            <UiEmptyDescription>
              {{ $t("programs.list.empty.description") }}
            </UiEmptyDescription>
          </UiEmptyHeader>

          <UiEmptyContent>
            <UiButton>
              <Plus />
              {{ $t("common.buttons.new.program") }}
            </UiButton>
          </UiEmptyContent>
        </UiEmpty>
      </template>
    </main>
  </UiPage>
</template>
