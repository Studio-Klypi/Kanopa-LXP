<script setup lang="ts">
import { ChevronDown, ChevronUp, Plus, Settings, Shield } from '@lucide/vue';
import {
  type Nullable,
  type Organization,
  StringUtils,
  type User,
  type UserOrganization,
} from '@kanopa/types';

const { locale } = useI18n();

const props = defineProps<{
  user: User;
  organization: Nullable<Organization>;
  urls: {
    adminPortal: string;
    adminSettings: string;
    learn: string;
  };
}>();

function computeLink(link: string, organization?: UserOrganization): string {
  if (organization)
    return StringUtils.replace(link, { alias: organization.alias });

  return props.organization
    ? StringUtils.replace(link, { alias: props.organization.alias })
    : link.replace('{alias}.', '');
}

const otherOrganizations = computed(() =>
  props.user.organizations.filter(o => o.id !== props.organization?.id),
);
</script>

<template>
  <UiDropdownMenu
    v-if="user.organizations.length"
    v-slot="{ open }"
  >
    <UiDropdownMenuTrigger as-child>
      <UiButton
        variant="ghost"
        class="pl-1! py-1! h-auto!"
      >
        <UiAvatar class="size-7">
          <UiAvatarFallback>
            {{ organization?.name.slice(0, 2) }}
          </UiAvatarFallback>
        </UiAvatar>

        {{ organization?.name }}

        <component
          :is="open ? ChevronUp : ChevronDown"
          class="text-muted-foreground"
        />
      </UiButton>
    </UiDropdownMenuTrigger>
    <UiDropdownMenuContent align="start">
      <UiDropdownMenuGroup class="flex items-center gap-3 px-2 pt-1 pb-2">
        <UiAvatar>
          <UiAvatarFallback>
            {{ organization?.name.slice(0, 2) }}
          </UiAvatarFallback>
        </UiAvatar>

        <div class="*:leading-none">
          <p class="font-medium">
            {{ organization?.name }}
          </p>
          <p class="text-sm text-muted-foreground">
            {{ organization?.plan.name[locale] }}
          </p>
        </div>
      </UiDropdownMenuGroup>
      <UiDropdownMenuGroup>
        <NuxtLink
          :to="computeLink(urls.adminPortal)"
          external
        >
          <UiDropdownMenuItem>
            <Shield />
            {{ $t("navigation.organization.admin-portal") }}
          </UiDropdownMenuItem>
        </NuxtLink>
        <NuxtLink
          :to="computeLink(urls.adminSettings)"
          external
        >
          <UiDropdownMenuItem>
            <Settings />
            {{ $t("navigation.organization.settings") }}
          </UiDropdownMenuItem>
        </NuxtLink>
      </UiDropdownMenuGroup>
      <UiDropdownMenuSeparator />
      <UiDropdownMenuGroup>
        <NuxtLink
          v-for="org in otherOrganizations"
          :key="org.id"
          :to="computeLink(urls.learn, org)"
          external
        >
          <UiDropdownMenuItem>
            <UiAvatar class="size-6 rounded-sm">
              <UiAvatarFallback class="text-xs">
                {{ org.name.slice(0, 2) }}
              </UiAvatarFallback>
            </UiAvatar>

            {{ org.name }}
          </UiDropdownMenuItem>
        </NuxtLink>
        <NuxtLink to="/organizations/new">
          <UiDropdownMenuItem>
            <Plus />
            {{ $t("common.buttons.new.organization") }}
          </UiDropdownMenuItem>
        </NuxtLink>
      </UiDropdownMenuGroup>
    </UiDropdownMenuContent>
  </UiDropdownMenu>
  <div
    v-else
    class="text-sm flex items-center gap-2 py-1 pl-1"
  >
    <UiAvatar class="size-7">
      <UiAvatarFallback class="bg-primary text-primary-foreground">
        KA
      </UiAvatarFallback>
    </UiAvatar>

    <p class="font-medium">
      Kanopa
    </p>
  </div>
</template>
