<script setup lang="ts">
import { LogOut, Settings, UserIcon } from '@lucide/vue';
import {
  type Nullable,
  type Organization,
  StringUtils,
  type User,
} from '@kanopa/types';

const props = defineProps<{
  user: User;
  organization: Nullable<Organization>;
  urls: {
    api: string;
    login: string;
  };
}>();

const apiUrl = props.urls.api;

const loading = ref<boolean>(false);
async function logout() {
  if (loading.value) return;
  loading.value = true;

  try {
    await $fetch(`${apiUrl}/auth/logout`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (props.organization)
      useExternalNavigation(
        StringUtils.replace(props.urls.login, {
          alias: props.organization.alias,
        }),
      );
    else if (props.user.organizations.length === 1)
      useExternalNavigation(
        StringUtils.replace(props.urls.login, {
          alias: props.user.organizations[0]!.alias,
        }),
      );
    else useExternalNavigation(props.urls.login.replace('{alias}.', ''));
  }
  catch (e) {
    console.error(e);
  }
  finally {
    loading.value = false;
  }
}
</script>

<template>
  <UiDropdownMenu>
    <UiDropdownMenuTrigger as-child>
      <UiButton
        size="icon"
        variant="ghost"
      >
        <UiAvatar>
          <UiAvatarImage
            v-if="user.avatar?.url"
            :src="user.avatar.url"
          />
          <UiAvatarFallback>
            {{ user.name.initials }}
          </UiAvatarFallback>
        </UiAvatar>
      </UiButton>
    </UiDropdownMenuTrigger>

    <UiDropdownMenuContent align="end">
      <UiDropdownMenuGroup class="px-2 pt-1 pb-2 flex items-center gap-3">
        <UiAvatar>
          <UiAvatarImage
            v-if="user.avatar?.url"
            :src="user.avatar.url"
          />
          <UiAvatarFallback>
            {{ user.name.initials }}
          </UiAvatarFallback>
        </UiAvatar>

        <div class="*:leading-none">
          <p class="font-semibold">
            {{ user.name.full }}
          </p>
          <p class="text-sm text-muted-foreground">
            {{ user.contacts.email }}
          </p>
        </div>
      </UiDropdownMenuGroup>
      <UiDropdownMenuGroup>
        <NuxtLink to="/account/profile">
          <UiDropdownMenuItem>
            <UserIcon />
            {{ $t("common.navigation.user.profile") }}
          </UiDropdownMenuItem>
        </NuxtLink>
        <NuxtLink to="/account/settings">
          <UiDropdownMenuItem>
            <Settings />
            {{ $t("common.navigation.user.settings") }}
          </UiDropdownMenuItem>
        </NuxtLink>
      </UiDropdownMenuGroup>
      <UiDropdownMenuSeparator />
      <UiDropdownMenuGroup>
        <UiDropdownMenuItem
          variant="destructive"
          :disabled="loading"
          @click="() => logout()"
        >
          <UiSpinner v-if="loading" />
          <LogOut v-else />
          {{ $t("common.navigation.user.logout") }}
        </UiDropdownMenuItem>
      </UiDropdownMenuGroup>
    </UiDropdownMenuContent>
  </UiDropdownMenu>
</template>
