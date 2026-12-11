<script setup lang="ts">
const navigation = [
  'organization',
  // 'shop',
  'billing',
  'data',
];

const activeClasses = 'bg-primary/15! text-primary!';
</script>

<template>
  <UiContainer class="max-w-7xl w-full! flex flex-col gap-8">
    <header>
      <h1 class="text-4xl font-semibold">
        Paramètres
      </h1>
    </header>

    <main
      class="flex flex-col @3xl/layout:flex-row @3xl/layout:items-start gap-8"
    >
      <nav
        class="shrink-0 flex flex-row overflow-x-auto w-full bg-safe-background @3xl/layout:flex-col @3xl/layout:overflow-x-hidden @3xl/layout:max-w-3xs"
      >
        <UiButton
          v-for="(link, index) in navigation"
          :key="link"
          variant="ghost"
          class="justify-start"
          as-child
        >
          <NuxtLink
            :to="`/settings/${index === 0 ? '' : link}`"
            :exact-active-class="index === 0 ? activeClasses : ''"
            :active-class="index === 0 ? '' : activeClasses"
          >
            {{ $t(`settings.navigation.${link}`) }}
          </NuxtLink>
        </UiButton>
      </nav>

      <NuxtPage />
    </main>
  </UiContainer>
</template>
