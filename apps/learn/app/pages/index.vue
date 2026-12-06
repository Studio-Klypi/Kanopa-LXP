<script setup lang="ts">
const organization = useActiveOrganization();
</script>

<template>
  <UiPage>
    {{ organization?.name }}
  </UiPage>
</template>
