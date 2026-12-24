<script setup lang="ts">
import type { UserOrganization } from '@kanopa/types';
import useOrganizationThemeVars from '~/composables/useOrganizationThemeVars';

const props = defineProps<{
  organization: UserOrganization;
  link: string;
}>();

const avatarVars = useOrganizationThemeVars(
  () => props.organization,
  ['primary', 'primary-foreground'],
);
</script>

<template>
  <NuxtLink
    :to="link"
    external
  >
    <UiDropdownMenuItem>
      <UiAvatar
        class="size-6 rounded-sm"
        :style="avatarVars"
      >
        <UiAvatarImage
          v-if="organization.logoUrl"
          :src="organization.logoUrl"
        />
        <UiAvatarFallback class="text-xs text-primary-foreground bg-primary">
          {{ organization.name.slice(0, 2) }}
        </UiAvatarFallback>
      </UiAvatar>

      {{ organization.name }}
    </UiDropdownMenuItem>
  </NuxtLink>
</template>
