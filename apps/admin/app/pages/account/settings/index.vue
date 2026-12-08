<script setup lang="ts">
import AccountProfileSettings from '@kanopa/design/app/components/pages/account/settings/AccountProfileSettings.vue';
import { App } from '@kanopa/types';

const user = useActiveUser();

const store = useAuth();
</script>

<template>
  <AccountProfileSettings
    :user
    :app="App.Admin"
    @user-updated="store.storeUser"
  />
</template>
