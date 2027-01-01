<script setup lang="ts">
import { Plus } from '@lucide/vue';
import { StringUtils } from '@kanopa/types';

definePageMeta({
  middleware: [
    () => {
      const { organization } = storeToRefs(useAuth());
      if (organization.value) return navigateTo('/');
    },
    () => {
      const user = useActiveUser();
      if (!user.value.organizations.length)
        return navigateTo('/organizations/new');
      if (user.value.organizations.length === 1) {
        const alias = user.value.organizations[0]!.alias;
        if (useSubdomain().value === alias) return;
        useExternalNavigation(
          StringUtils.replace(useRuntimeConfig().public.apps.learn, { alias }),
        );
        return;
      }
      return;
    },
  ],
});

const user = useActiveUser();
</script>

<template>
  <UiPage
    name="organizations.list"
    class="py-12"
  >
    <UiContainer class="max-w-xl flex flex-col gap-8">
      <header class="flex justify-center">
        <h1 class="text-3xl font-bold text-center">
          {{ $t("organization.list.title") }}
        </h1>
      </header>

      <main class="flex flex-col border rounded-lg overflow-hidden">
        <OrganizationListCard
          v-for="org in user.organizations"
          :key="org.id"
          :organization="org"
        />
      </main>

      <footer class="flex flex-col items-center">
        <UiButton as-child>
          <NuxtLink to="/organizations/new">
            <Plus />
            {{ $t("common.buttons.new.organization") }}
          </NuxtLink>
        </UiButton>
        <UiButton variant="link">
          {{ $t("common.buttons.join.organization") }}
        </UiButton>
      </footer>
    </UiContainer>
  </UiPage>
</template>
