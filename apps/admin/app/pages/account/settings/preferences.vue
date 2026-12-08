<script setup lang="ts">
import AccountPreferencesSettings from '@kanopa/design/app/components/pages/account/settings/AccountPreferencesSettings.vue';
import { App } from '@kanopa/types';

const user = useActiveUser();

const store = useAuth();
</script>

<template>
  <AccountPreferencesSettings
    :user
    :app="App.Admin"
    @user-updated="store.storeUser"
  />
</template>
