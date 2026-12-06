<script setup lang="ts">
import OrganizationSelector from '@kanopa/design/app/components/menus/OrganizationSelector.vue';
import UserMenu from '@kanopa/design/app/components/menus/UserMenu.vue';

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

const user = useActiveUser();
const { organization } = storeToRefs(useAuth());
</script>

<template>
  <UiLayout>
    <header
      class="sticky top-0 z-1 bg-background border-b py-3 px-8 flex items-center gap-8"
    >
      <OrganizationSelector
        :user
        :organization
        :urls="{
          adminPortal: useRuntimeConfig().public.apps.admin.url,
          adminSettings: useRuntimeConfig().public.apps.admin.settings,
          learn: useRuntimeConfig().public.apps.learn,
        }"
      />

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

      <UserMenu
        :user
        :organization
        :urls="{
          api: useRuntimeConfig().public.api.url,
          login: useRuntimeConfig().public.apps.auth.login,
        }"
      />
    </header>

    <NuxtPage />
  </UiLayout>
</template>
