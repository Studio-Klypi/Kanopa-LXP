<script setup lang="ts">
import TopBar from '~/components/layout/TopBar.vue';
</script>

<template>
  <UiLayout class="h-dvh overflow-hidden h-dvh!">
    <TopBar />

    <main class="flex-1 flex flex-col min-h-0 overflow-hidden">
      <NuxtPage />
    </main>
  </UiLayout>
</template>
