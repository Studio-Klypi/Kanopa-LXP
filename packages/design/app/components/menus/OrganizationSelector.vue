<script setup lang="ts">
import {
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Plus,
  Settings,
  Shield,
} from '@lucide/vue';
import {
  App,
  type Nullable,
  type Organization,
  StringUtils,
  type User,
  type UserOrganization,
} from '@kanopa/types';
import OrganizationSelectorItem from '~/components/menus/OrganizationSelectorItem.vue';

const { locale } = useI18n();

const props = defineProps<{
  user: User;
  organization: Nullable<Organization>;
  app: App;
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
      <slot>
        <UiButton
          variant="ghost"
          class="pl-1! py-1! h-auto!"
        >
          <UiAvatar class="size-7">
            <UiAvatarImage
              v-if="organization?.logo?.url"
              :src="organization.logo.url"
            />
            <UiAvatarFallback class="bg-primary text-primary-foreground">
              {{ organization?.name.slice(0, 2) }}
            </UiAvatarFallback>
          </UiAvatar>

          {{ organization?.name }}

          <component
            :is="open ? ChevronUp : ChevronDown"
            class="text-muted-foreground"
          />
        </UiButton>
      </slot>
    </UiDropdownMenuTrigger>
    <UiDropdownMenuContent align="start">
      <UiDropdownMenuGroup class="flex items-center gap-3 px-2 pt-1 pb-2">
        <UiAvatar>
          <UiAvatarImage
            v-if="organization?.logo?.url"
            :src="organization.logo.url"
          />
          <UiAvatarFallback class="bg-primary text-primary-foreground">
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
          :to="computeLink(app === App.Admin ? urls.learn : urls.adminPortal)"
          external
        >
          <UiDropdownMenuItem>
            <template v-if="app === App.Admin">
              <GraduationCap />
              {{ $t("common.navigation.organization.learn-portal") }}
            </template>
            <template v-else>
              <Shield />
              {{ $t("common.navigation.organization.admin-portal") }}
            </template>
          </UiDropdownMenuItem>
        </NuxtLink>
        <NuxtLink
          :to="computeLink(urls.adminSettings)"
          :external="urls.adminSettings.startsWith('http')"
        >
          <UiDropdownMenuItem>
            <Settings />
            {{ $t("common.navigation.organization.settings") }}
          </UiDropdownMenuItem>
        </NuxtLink>
      </UiDropdownMenuGroup>
      <UiDropdownMenuSeparator />
      <UiDropdownMenuGroup>
        <UiDropdownMenuLabel>
          {{ $t("common.navigation.organization.other-organizations") }}
        </UiDropdownMenuLabel>
        <OrganizationSelectorItem
          v-for="org in otherOrganizations"
          :key="org.id"
          :organization="org"
          :link="
            computeLink(app === App.Admin ? urls.adminPortal : urls.learn, org)
          "
        />
        <NuxtLink :to="`${computeLink(urls.learn)}/organizations/new`">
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
