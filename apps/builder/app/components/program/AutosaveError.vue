<script setup lang="ts">
import type { AutosaveStatus } from '~/composables/useAutosave.ts';

defineProps<{
  status: AutosaveStatus;
}>();
</script>

<template>
  <UiAlert
    v-if="status === 'error'"
    variant="destructive"
  >
    <UiAlertDescription>
      {{ $t('autosave.error') }}
    </UiAlertDescription>
  </UiAlert>
</template>
