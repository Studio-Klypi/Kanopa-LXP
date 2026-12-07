<script setup lang="ts">
import AccountProfile from '@kanopa/design/app/components/pages/account/AccountProfile.vue';

const user = useActiveUser();
const { organization } = storeToRefs(useAuth());
</script>

<template>
  <AccountProfile
    :user
    :organization
  />
</template>
