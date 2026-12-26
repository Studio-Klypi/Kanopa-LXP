<script setup lang="ts">
import type { Stage } from '@kanopa/types';
import ConditionsConfig from '~/components/program/entities/ConditionsConfig.vue';

const stage = inject<Ref<Stage>>('stage')!;
const { lang } = storeToRefs(useProgram());
</script>

<template>
  <div class="min-h-full flex flex-col gap-4">
    <header class="pb-4 border-b">
      <p class="text-lg font-semibold">
        Réglages du module
      </p>
      <p class="text-xs text-muted-foreground">
        {{ stage.title[lang] }}
      </p>
    </header>

    <main class="flex flex-col gap-4">
      <ConditionsConfig :stage-id="stage.id" />
    </main>
  </div>
</template>
