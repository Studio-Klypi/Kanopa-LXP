<script setup lang="ts">
import { Laptop, Smartphone, Tablet } from '@lucide/vue';
import type { App, Device } from '@kanopa/types';
import { DevicePlatform } from '@kanopa/types';

const props = defineProps<{
  app: App;
  device: Device;
  disconnecting: boolean;
  forgetting: boolean;
}>();
defineEmits<{
  disconnect: [string];
  forget: [string];
}>();

const icon = computed(() => {
  switch (props.device.platform) {
    case DevicePlatform.Desktop:
      return Laptop;
    case DevicePlatform.Tablet:
      return Tablet;
    default:
      return Smartphone;
  }
});
</script>

<template>
  <div class="flex items-center gap-4">
    <div
      class="aspect-square size-10 rounded-md grid place-items-center bg-secondary/30"
    >
      <component
        :is="icon"
        class="size-5"
      />
    </div>

    <div class="flex-1 flex flex-col">
      <p class="text-lg font-semibold">
        {{ $t(`common.device-os.${device.os}`) }} · {{ device.browser }}
      </p>
      <p class="text-sm text-muted-foreground">
        {{
          $t("pages.account.settings.devices.last-activity", {
            date: $t("common.labels.timing.date-time.verbose", {
              date: useFormattedDate(
                device.lastSeenAt,
                $t("common.labels.timing.date.medium"),
              ),
              time: useFormattedDate(
                device.lastSeenAt,
                $t("common.labels.timing.time.short"),
              ),
            }),
          })
        }}
      </p>
    </div>

    <div>
      <UiBadge v-if="device.current">
        {{ $t("pages.account.settings.devices.current-device") }}
      </UiBadge>
      <UiButton
        v-else-if="device.connected"
        variant="outline"
        size="sm"
        :disabled="disconnecting"
        @click="() => $emit('disconnect', device.id)"
      >
        {{ $t("common.buttons.logout") }}
        <UiSpinner v-if="disconnecting" />
      </UiButton>
      <UiButton
        v-else
        variant="softDestructive"
        :disabled="forgetting"
        @click="() => $emit('forget', device.id)"
      >
        {{ $t("common.buttons.forget") }}
        <UiSpinner v-if="forgetting" />
      </UiButton>
    </div>
  </div>
</template>
