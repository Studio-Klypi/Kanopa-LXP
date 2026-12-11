<script setup lang="ts">
import AccountSettingsNavigation from '@kanopa/design/app/components/pages/account/settings/AccountSettingsNavigation.vue';
</script>

<template>
  <UiContainer
    class="max-w-7xl flex flex-col gap-8 @3xl/layout:flex-row @3xl/layout:items-start"
  >
    <AccountSettingsNavigation />

    <main class="@3xl/layout:flex-1">
      <NuxtPage />
    </main>
  </UiContainer>
</template>
