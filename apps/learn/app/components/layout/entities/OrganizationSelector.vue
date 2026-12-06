<script setup lang="ts">
import { ChevronDown, Plus, Settings, Shield } from '@lucide/vue';
import { StringUtils } from '@kanopa/types';

const user = useActiveUser();
const organization = useActiveOrganization();
const otherOrganizations = computed(() =>
  user.value.organizations.filter(o => o.id !== organization.value.id),
);
</script>

<template>
  <UiDropdownMenu v-if="user.organizations.length">
    <UiDropdownMenuTrigger as-child>
      <UiButton
        variant="ghost"
        class="pl-1! py-1! h-auto!"
      >
        <UiAvatar class="size-7">
          <UiAvatarFallback>
            {{ organization.name.slice(0, 2) }}
          </UiAvatarFallback>
        </UiAvatar>

        {{ organization.name }}

        <ChevronDown class="text-muted-foreground" />
      </UiButton>
    </UiDropdownMenuTrigger>
    <UiDropdownMenuContent align="start">
      <UiDropdownMenuGroup class="flex items-center gap-3 px-2 py-1">
        <UiAvatar>
          <UiAvatarFallback>
            {{ organization.name.slice(0, 2) }}
          </UiAvatarFallback>
        </UiAvatar>

        <div>
          <p class="font-medium">
            {{ organization.name }}
          </p>
          <p class="text-sm text-muted-foreground">
            {plan_name}
          </p>
        </div>
      </UiDropdownMenuGroup>
      <UiDropdownMenuGroup>
        <UiDropdownMenuItem>
          <Shield />
          {{ $t("navigation.organization.admin-portal") }}
        </UiDropdownMenuItem>
        <UiDropdownMenuItem>
          <Settings />
          {{ $t("navigation.organization.settings") }}
        </UiDropdownMenuItem>
      </UiDropdownMenuGroup>
      <UiDropdownMenuSeparator />
      <UiDropdownMenuGroup>
        <NuxtLink
          v-for="org in otherOrganizations"
          :key="org.id"
          :to="
            StringUtils.replace(useRuntimeConfig().public.apps.learn, {
              alias: org.alias,
            })
          "
          external
        >
          <UiDropdownMenuItem>
            <UiAvatar>
              <UiAvatarFallback>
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
