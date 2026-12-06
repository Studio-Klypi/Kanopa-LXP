<script setup lang="ts">
import { LogOut, Settings, User } from '@lucide/vue';

const user = useActiveUser();
const store = useAuth();
</script>

<template>
  <UiDropdownMenu>
    <UiDropdownMenuTrigger as-child>
      <UiButton
        size="icon"
        variant="ghost"
      >
        <UiAvatar>
          <UiAvatarFallback>
            {{ user.name.initials }}
          </UiAvatarFallback>
        </UiAvatar>
      </UiButton>
    </UiDropdownMenuTrigger>

    <UiDropdownMenuContent align="end">
      <UiDropdownMenuGroup class="px-2 pt-1 pb-2 flex items-center gap-3">
        <UiAvatar>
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
            <User />
            {{ $t("navigation.user.profile") }}
          </UiDropdownMenuItem>
        </NuxtLink>
        <NuxtLink to="/account/settings">
          <UiDropdownMenuItem>
            <Settings />
            {{ $t("navigation.user.settings") }}
          </UiDropdownMenuItem>
        </NuxtLink>
      </UiDropdownMenuGroup>
      <UiDropdownMenuSeparator />
      <UiDropdownMenuGroup>
        <UiDropdownMenuItem
          variant="destructive"
          @click="() => store.logout()"
        >
          <LogOut />
          {{ $t("navigation.user.logout") }}
        </UiDropdownMenuItem>
      </UiDropdownMenuGroup>
    </UiDropdownMenuContent>
  </UiDropdownMenu>
</template>
