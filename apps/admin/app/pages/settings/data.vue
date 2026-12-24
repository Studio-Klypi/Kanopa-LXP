<script setup lang="ts">
import { TriangleAlert } from '@lucide/vue';
import { BytesUtils } from '@kanopa/types';

const { storage } = useOrganizationStorage();

const percentage = computed(() => {
  if (!storage.value || storage.value.limitBytes === 0) return 0;
  return Math.min(100, (storage.value.usedBytes / storage.value.limitBytes) * 100);
});
const isNearLimit = computed(() => percentage.value >= 80);
</script>

<template>
  <UiPage name="settings.data">
    <UiCard v-if="storage">
      <UiCardHeader>
        <UiCardTitle>{{ $t('settings.storage.title') }}</UiCardTitle>
      </UiCardHeader>
      <UiCardContent class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
          <UiProgress
            :model-value="percentage"
            :class="isNearLimit ? '[&_[data-slot=progress-indicator]]:bg-destructive' : ''"
          />
          <p class="text-sm text-muted-foreground">
            {{ $t('settings.storage.used', {
              used: BytesUtils.format(storage.usedBytes),
              limit: BytesUtils.format(storage.limitBytes),
            }) }}
          </p>
        </div>

        <UiAlert
          v-if="isNearLimit"
          variant="destructive"
        >
          <TriangleAlert />
          <UiAlertDescription>{{ $t('settings.storage.warning') }}</UiAlertDescription>
        </UiAlert>

        <div class="flex flex-col gap-2">
          <p class="text-sm font-medium">
            {{ $t('settings.storage.breakdown.title') }}
          </p>
          <div
            v-for="item in storage.breakdown"
            :key="item.purpose"
            class="flex items-center justify-between text-sm"
          >
            <span>{{ $t(`settings.storage.purpose.${item.purpose}`) }}</span>
            <span class="text-muted-foreground">
              {{ BytesUtils.format(item.bytes) }} · {{ $t('settings.storage.breakdown.count', item.count, { named: { count: item.count } }) }}
            </span>
          </div>
        </div>

        <p class="text-sm text-muted-foreground">
          {{ $t('settings.storage.max-file', { size: BytesUtils.format(storage.maxFileBytes) }) }}
        </p>
      </UiCardContent>
    </UiCard>
  </UiPage>
</template>
