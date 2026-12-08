<script setup lang="ts">
import AccountOrganizationsSettings from '@kanopa/design/app/components/pages/account/settings/AccountOrganizationsSettings.vue';
import { App } from '@kanopa/types';

const user = useActiveUser();
</script>

<template>
  <AccountOrganizationsSettings
    :user
    :app="App.Admin"
  />
</template>
