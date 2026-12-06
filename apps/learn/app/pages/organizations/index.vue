<script setup lang="ts">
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
  <UiPage name="organizations.list">
    {{ user.organizations }}
  </UiPage>
</template>
