<script setup lang="ts">
import OrganizationSelector from '@kanopa/design/app/components/menus/OrganizationSelector.vue';
import {
  BookOpen,
  Calendar,
  ChevronsUpDown,
  LibraryBig,
  PartyPopper,
  SquareArrowOutUpRight,
} from '@lucide/vue';
import { App, EntitlementKey } from '@kanopa/types';
import type { HTMLAttributes } from 'vue';

const { locale } = useI18n();

const user = useActiveUser();
const organization = useActiveOrganization();
const avatarVars = useOrganizationThemeVars(organization, [
  'primary',
  'primary-foreground',
]);

const groups = useNavigation();
const activeClasses: HTMLAttributes['class']
  = 'bg-sidebar-primary! text-sidebar-primary-foreground!';

const maxLearners = useOrganizationEntitlement<number | null>(
  EntitlementKey.MaxActiveLearners,
);
const learnersProgress = computed(() => {
  const value = organization.value.statistics.usage.users.learners;
  const limit = maxLearners.value;

  if (!limit) return 100;
  return (value / limit) * 100;
});
</script>

<template>
  <UiSidebar
    v-slot="{ state }"
    variant="floating"
    collapsible="icon"
  >
    <UiSidebarHeader>
      <UiSidebarMenu>
        <OrganizationSelector
          :user
          :organization
          :app="App.Admin"
          :urls="{
            adminPortal: useRuntimeConfig().public.apps.admin,
            adminSettings: '/settings',
            learn: useRuntimeConfig().public.apps.learn,
          }"
        >
          <UiSidebarMenuButton
            size="lg"
            :tooltip="organization.name"
          >
            <UiAvatar>
              <UiAvatarImage
                v-if="organization.logo?.url"
                :src="organization.logo.url"
              />
              <UiAvatarFallback
                :style="avatarVars"
                class="bg-primary text-primary-foreground"
              >
                {{ organization.name.slice(0, 2) }}
              </UiAvatarFallback>
            </UiAvatar>

            <span class="truncate text-base! font-semibold flex-1">
              {{ organization.name }}
            </span>

            <ChevronsUpDown />
          </UiSidebarMenuButton>
        </OrganizationSelector>
      </UiSidebarMenu>
    </UiSidebarHeader>

    <UiSidebarContent>
      <UiSidebarGroup
        v-for="group in groups"
        :key="group.key"
      >
        <UiSidebarGroupLabel v-if="group.showLabel">
          {{ $t(`navigation.${group.key}.label`) }}
        </UiSidebarGroupLabel>

        <UiSidebarGroupContent>
          <UiSidebarMenu>
            <UiSidebarMenuItem
              v-for="item in group.items"
              :key="item.key"
            >
              <UiSidebarMenuButton
                v-if="item.enabled === undefined || item.enabled"
                :tooltip="$t(`navigation.${group.key}.${item.key}`)"
                as-child
              >
                <NuxtLink
                  :exact-active-class="item.exact ? activeClasses : ''"
                  :active-class="item.exact ? '' : activeClasses"
                  :to="item.url"
                >
                  <component :is="item.icon" />
                  {{ $t(`navigation.${group.key}.${item.key}`) }}
                </NuxtLink>
              </UiSidebarMenuButton>
              <UiSidebarMenuButton
                v-else
                disabled
              >
                <component :is="item.icon" />
                {{ $t(`navigation.${group.key}.${item.key}`) }}
                <UiBadge
                  v-if="item.wip"
                  variant="secondary"
                  class="ml-auto"
                >
                  {{ $t("common.labels.soon") }}
                </UiBadge>
              </UiSidebarMenuButton>
            </UiSidebarMenuItem>
          </UiSidebarMenu>
        </UiSidebarGroupContent>
      </UiSidebarGroup>
    </UiSidebarContent>

    <UiSidebarFooter>
      <div
        v-if="state === 'collapsed'"
        class="size-8 grid place-items-center"
      >
        <UiTooltip>
          <UiTooltipTrigger>
            <UiProgress
              variant="circular"
              :model-value="learnersProgress"
              class="size-6"
              :stroke-width="12"
            />
          </UiTooltipTrigger>

          <UiTooltipContent side="right">
            <p>
              {{ $t("navigation.subscription.active-learners") }}:
              {{ organization.statistics.usage.users.learners }} /
              {{ maxLearners }}
            </p>
          </UiTooltipContent>
        </UiTooltip>
      </div>
      <UiCard
        v-else
        class="py-4 gap-4"
      >
        <UiCardHeader class="px-4 gap-0">
          <UiCardDescription class="text-xs">
            {{ $t("navigation.subscription.title") }}
          </UiCardDescription>
          <UiCardTitle class="text-sm">
            {{ organization.plan.name[locale] }}
          </UiCardTitle>
        </UiCardHeader>

        <UiCardContent class="px-4 flex flex-col gap-2">
          <div class="flex items-center justify-between">
            <p class="text-xs text-muted-foreground">
              {{ $t("navigation.subscription.active-learners") }}
            </p>
            <p class="text-xs font-semibold">
              {{ organization.statistics.usage.users.learners }} /
              {{ maxLearners ?? "∞" }}
            </p>
          </div>
          <UiProgress :model-value="learnersProgress" />
        </UiCardContent>
      </UiCard>

      <UiSidebarMenu>
        <UiSidebarMenuItem>
          <UiSidebarMenuButton
            disabled
            :tooltip="$t('navigation.events')"
          >
            <Calendar />
            {{ $t("navigation.events") }}
            <SquareArrowOutUpRight
              v-if="false"
              class="size-3! text-muted-foreground! ml-auto"
            />
            <UiBadge
              variant="secondary"
              class="ml-auto"
            >
              {{ $t("common.labels.soon") }}
            </UiBadge>
          </UiSidebarMenuButton>
        </UiSidebarMenuItem>
        <UiSidebarMenuItem>
          <UiSidebarMenuButton
            :tooltip="$t('navigation.resources')"
            disabled
          >
            <LibraryBig />
            {{ $t("navigation.resources") }}
            <SquareArrowOutUpRight
              v-if="false"
              class="size-3! text-muted-foreground! ml-auto"
            />
            <UiBadge
              variant="secondary"
              class="ml-auto"
            >
              {{ $t("common.labels.soon") }}
            </UiBadge>
          </UiSidebarMenuButton>
        </UiSidebarMenuItem>
        <UiSidebarMenuItem>
          <UiSidebarMenuButton
            :tooltip="$t('navigation.news')"
            disabled
          >
            <PartyPopper />
            {{ $t("navigation.news") }}
            <SquareArrowOutUpRight
              v-if="false"
              class="size-3! text-muted-foreground! ml-auto"
            />
            <UiBadge
              variant="secondary"
              class="ml-auto"
            >
              {{ $t("common.labels.soon") }}
            </UiBadge>
          </UiSidebarMenuButton>
        </UiSidebarMenuItem>
        <UiSidebarMenuItem>
          <UiSidebarMenuButton
            :tooltip="$t('navigation.docs')"
            disabled
          >
            <BookOpen />
            {{ $t("navigation.docs") }}
            <SquareArrowOutUpRight
              v-if="false"
              class="size-3! text-muted-foreground! ml-auto"
            />
            <UiBadge
              variant="secondary"
              class="ml-auto"
            >
              {{ $t("common.labels.soon") }}
            </UiBadge>
          </UiSidebarMenuButton>
        </UiSidebarMenuItem>
      </UiSidebarMenu>

      <p
        v-if="state !== 'collapsed'"
        class="text-center text-xs opacity-25"
      >
        v0.1.0-alpha
      </p>
    </UiSidebarFooter>

    <UiSidebarRail />
  </UiSidebar>
</template>
