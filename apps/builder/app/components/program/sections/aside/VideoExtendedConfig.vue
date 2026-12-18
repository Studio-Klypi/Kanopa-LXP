<script setup lang="ts">
import type { Content, Section, Stage } from '@kanopa/types';

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;
</script>

<template>
  <div class="flex flex-col gap-4">
    video config extended
  </div>
</template>
