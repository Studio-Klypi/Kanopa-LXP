<script setup lang="ts">
import AccountProfileSettings from '@kanopa/design/app/components/pages/account/settings/AccountProfileSettings.vue';

const user = useActiveUser();
</script>

<template>
  <AccountProfileSettings :user />
</template>
