<script setup lang="ts">
import type { App } from '@kanopa/types';
import DeviceLine from '~/components/pages/account/entities/DeviceLine.vue';

const props = defineProps<{
  app: App;
}>();

const {
  disconnecting,
  disconnectingAll,
  forgetting,
  devices,
  disconnect,
  disconnectAll,
  forget,
} = useUserDevices(props.app);
</script>

<template>
  <UiPage name="account.settings.devices">
    <UiCard>
      <UiCardHeader
        class="flex flex-col items-start @xl/page:flex-row @xl/page:items-center @xl/page:justify-between border-b"
      >
        <UiCardTitle class="text-2xl">
          {{ $t("pages.account.settings.devices.title") }}
        </UiCardTitle>

        <UiButton
          variant="outline"
          :disabled="disconnectingAll"
          @click="disconnectAll"
        >
          {{ $t("pages.account.settings.devices.logout-devices") }}
          <UiSpinner v-if="disconnectingAll" />
        </UiButton>
      </UiCardHeader>

      <UiCardContent
        class="flex flex-col *:first:pt-0! *:last:pb-0! *:py-3 divide-y"
      >
        <DeviceLine
          v-for="device in devices"
          :key="device.id"
          :device
          :app
          :disconnecting="disconnecting.includes(device.id)"
          :forgetting="forgetting.includes(device.id)"
          @disconnect="disconnect"
          @forget="forget"
        />
      </UiCardContent>
    </UiCard>
  </UiPage>
</template>
