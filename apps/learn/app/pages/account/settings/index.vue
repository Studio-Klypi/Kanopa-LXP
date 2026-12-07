<script setup lang="ts">
import AccountProfileSettings from '@kanopa/design/app/components/pages/account/settings/AccountProfileSettings.vue';
import { App } from '@kanopa/types';

const user = useActiveUser();
</script>

<template>
  <AccountProfileSettings
    :user
    :app="App.Learn"
  />
</template>
