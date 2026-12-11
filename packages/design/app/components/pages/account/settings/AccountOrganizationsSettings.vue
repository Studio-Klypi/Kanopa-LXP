<script setup lang="ts">
import type { App, User } from '@kanopa/types';
import OrganizationLine from '~/components/pages/account/entities/OrganizationLine.vue';

defineProps<{
  user: User;
  app: App;
}>();
</script>

<template>
  <UiPage name="account.settings.organizations">
    <UiCard>
      <UiCardHeader class="border-b">
        <UiCardTitle class="text-2xl">
          {{ $t("pages.account.settings.organizations.title") }}
        </UiCardTitle>
      </UiCardHeader>

      <UiCardContent
        class="flex flex-col *:py-3 *:first:pt-0! *:last:pb-0! divide-y"
      >
        <OrganizationLine
          v-for="organization in user.organizations"
          :key="organization.id"
          :organization
        />
      </UiCardContent>
    </UiCard>
  </UiPage>
</template>
