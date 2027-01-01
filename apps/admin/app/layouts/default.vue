<script setup lang="ts">
import AppSidebar from '~/components/navigation/AppSidebar.vue';
import UserMenu from '@kanopa/design/app/components/menus/UserMenu.vue';

const user = useActiveUser();
const organization = useActiveOrganization();
</script>

<template>
  <UiSidebarProvider>
    <AppSidebar />

    <UiSidebarInset class="bg-transparent flex flex-col min-h-0">
      <UiLayout>
        <header
          class="sticky top-0 z-1 bg-safe-background pl-3 pr-4 py-2 flex items-center justify-between"
        >
          <UiSidebarTrigger />

          <div class="flex items-center gap-2">
            <UserMenu
              :user
              :organization
              :urls="{
                api: useRuntimeConfig().public.api.url,
                login: useRuntimeConfig().public.apps.auth.login,
              }"
            />
          </div>
        </header>

        <main class="flex-1 flex flex-col min-h-0 p-4">
          <NuxtPage />
        </main>
      </UiLayout>
    </UiSidebarInset>
  </UiSidebarProvider>
</template>
