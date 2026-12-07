<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

const links = [
  {
    key: 'profile',
    url: '/account/settings',
  },
  {
    key: 'preferences',
    url: '/account/settings/preferences',
  },
  {
    key: 'security',
    url: '/account/settings/security',
  },
  {
    key: 'devices',
    url: '/account/settings/devices',
  },
  {
    key: 'organizations',
    url: '/account/settings/organizations',
  },
  {
    key: 'data',
    url: '/account/settings/data',
  },
];

const activeClasses: HTMLAttributes['class'] = 'bg-primary/15! text-primary!';
</script>

<template>
  <nav
    class="flex flex-row overflow-x-auto bg-background sticky top-18 @3xl/layout:top-24 @3xl/layout:flex-col @3xl/layout:overflow-x-hidden @3xl/layout:max-w-3xs"
  >
    <p
      class="hidden @3xl/layout:block text-sm uppercase font-medium text-muted-foreground mb-3"
    >
      {{ $t("pages.account.settings.navigation.title") }}
    </p>

    <UiButton
      v-for="link in links"
      :key="link.key"
      variant="ghost"
      class="justify-start"
      as-child
    >
      <NuxtLink
        :to="link.url"
        :exact-active-class="link.key === 'profile' ? activeClasses : ''"
        :active-class="link.key === 'profile' ? '' : activeClasses"
      >
        {{ $t(`pages.account.settings.navigation.${link.key}`) }}
      </NuxtLink>
    </UiButton>

    <p class="hidden @3xl/layout:block text-sm text-muted-foreground mt-6">
      {{ $t("pages.account.settings.navigation.foot") }}
    </p>
  </nav>
</template>
