<script setup lang="ts">
import TopBar from '~/components/layout/TopBar.vue';
</script>

<template>
  <UiLayout>
    <TopBar />

    <main class="flex-1 flex flex-col min-h-0 p-8">
      <NuxtPage />
    </main>
  </UiLayout>
</template>
