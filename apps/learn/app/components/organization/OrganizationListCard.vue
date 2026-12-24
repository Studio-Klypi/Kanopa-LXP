<script setup lang="ts">
import { StringUtils, type UserOrganization } from '@kanopa/types';

const props = defineProps<{
  organization: UserOrganization;
}>();
const url = StringUtils.replace(useRuntimeConfig().public.apps.learn, {
  alias: props.organization.alias,
});
const avatarVars = useOrganizationThemeVars(() => props.organization, [
  'primary',
  'primary-foreground',
]);
</script>

<template>
  <UiButton
    variant="ghost"
    as-child
    class="h-auto! pl-2! justify-start"
  >
    <NuxtLink
      :to="url"
      external
    >
      <UiAvatar :style="avatarVars">
        <UiAvatarImage
          v-if="organization.logoUrl"
          :src="organization.logoUrl"
        />
        <UiAvatarFallback class="bg-primary text-primary-foreground">
          {{ organization.name.slice(0, 2) }}
        </UiAvatarFallback>
      </UiAvatar>

      {{ organization.name }}

      <span class="ml-auto font-normal! text-muted-foreground!">
        {{ $t(`common.roles.${organization.role}`) }}
      </span>
    </NuxtLink>
  </UiButton>
</template>
