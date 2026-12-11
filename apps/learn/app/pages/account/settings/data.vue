<script setup lang="ts">
import AccountDataSettings from '@kanopa/design/app/components/pages/account/settings/AccountDataSettings.vue';
import { App } from '@kanopa/types';

const user = useActiveUser();
</script>

<template>
  <AccountDataSettings
    :user
    :app="App.Learn"
  />
</template>
