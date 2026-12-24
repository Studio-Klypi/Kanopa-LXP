<script setup lang="ts">
import type { UserOrganization } from '@kanopa/types';
import { StringUtils } from '@kanopa/types';

const props = defineProps<{
  organization: UserOrganization;
}>();

const avatarVars = useOrganizationThemeVars(props.organization, [
  'primary',
  'primary-foreground',
]);
</script>

<template>
  <div class="flex items-center gap-4">
    <UiAvatar class="size-10">
      <UiAvatarImage
        v-if="organization.logoUrl"
        :src="organization.logoUrl"
      />
      <UiAvatarFallback
        class="uppercase bg-primary text-primary-foreground"
        :style="avatarVars"
      >
        {{ organization.name.slice(0, 2) }}
      </UiAvatarFallback>
    </UiAvatar>

    <div class="flex-1 flex flex-col">
      <p class="font-medium">
        {{ organization.name }}
      </p>
      <p class="text-sm text-muted-foreground">
        {{ $t(`common.roles.${organization.role}`) }} ·
        {{ organization.alias }}.kanopa.app
      </p>
    </div>

    <div class="flex items-center gap-2">
      <UiButton
        variant="outline"
        size="sm"
        as-child
      >
        <NuxtLink
          :to="
            StringUtils.replace(useRuntimeConfig().public.apps.learn, {
              alias: organization.alias,
            })
          "
        >
          {{ $t("common.buttons.open") }}
        </NuxtLink>
      </UiButton>
    </div>
  </div>
</template>
