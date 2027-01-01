<script setup lang="ts">
import UserMenu from '@kanopa/design/app/components/menus/UserMenu.vue';
import OrganizationSelector from '@kanopa/design/app/components/menus/OrganizationSelector.vue';
import NavigationButton from '~/components/layout/entities/NavigationButton.vue';
import { App } from '@kanopa/types';

const user = useActiveUser();
const { organization } = storeToRefs(useAuth());
</script>

<template>
  <header
    class="sticky top-0 z-1 bg-background flex items-center gap-8 border-b px-8 py-3"
  >
    <OrganizationSelector
      v-if="organization"
      :user
      :organization
      :app="App.Learn"
      :urls="{
        adminPortal: useRuntimeConfig().public.apps.admin,
        adminSettings: `${useRuntimeConfig().public.apps.admin}/settings`,
        learn: useRuntimeConfig().public.apps.learn,
      }"
    />
    <div
      v-else
      class="py-1 px-2 flex items-center gap-2 font-medium text-sm"
    >
      <UiAvatar>
        <UiAvatarFallback class="bg-primary text-primary-foreground">
          KA
        </UiAvatarFallback>
      </UiAvatar>
      <p>Kanopa</p>
    </div>

    <nav class="flex-1">
      <NavigationButton
        v-for="link in useNavigation()"
        :key="link.key"
        :to="link.url"
        :exact="link.key === 'home'"
      >
        {{ $t(`navigation.${link.key}`) }}
      </NavigationButton>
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
</template>
