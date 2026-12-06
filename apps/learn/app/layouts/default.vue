<script setup lang="ts">
import OrganizationSelector from '~/components/layout/entities/OrganizationSelector.vue';
import UserMenu from '~/components/layout/entities/UserMenu.vue';

const links = [
  {
    key: 'home',
    url: '/',
  },
  {
    key: 'cohorts',
    url: '/cohorts',
  },
  {
    key: 'calendar',
    url: '/calendar',
  },
  {
    key: 'messages',
    url: '/messages',
  },
  {
    key: 'documents',
    url: '/documents',
  },
  {
    key: 'badges',
    url: '/badges',
  },
  {
    key: 'activity',
    url: '/activity',
  },
  {
    key: 'support',
    url: '/support',
  },
];
</script>

<template>
  <UiLayout>
    <header
      class="sticky top-0 z-1 bg-background border-b py-3 px-8 flex items-center gap-8"
    >
      <OrganizationSelector />

      <nav class="flex-1">
        <UiButton
          v-for="link in links"
          :key="link.key"
          variant="ghost"
          as-child
        >
          <NuxtLink :to="link.url">
            {{ $t(`navigation.${link.key}`) }}
          </NuxtLink>
        </UiButton>
      </nav>

      <UserMenu />
    </header>

    <NuxtPage />
  </UiLayout>
</template>
