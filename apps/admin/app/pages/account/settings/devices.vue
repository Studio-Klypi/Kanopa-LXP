<script setup lang="ts">
import AccountDevicesSettings from '@kanopa/design/app/components/pages/account/settings/AccountDevicesSettings.vue';
import { App } from '@kanopa/types';
</script>

<template>
  <AccountDevicesSettings :app="App.Admin" />
</template>
