<script setup lang="ts" generic="TData">
import type { ConfirmDialogProps } from '~/components/ui/confirm-dialog/index.ts';

withDefaults(defineProps<ConfirmDialogProps<TData>>(), {
  hideTitle: false,
  hideDescription: false,
  hideCancel: false,
  hideAction: false,
  trigger: false,
});

defineEmits<{
  onConfirm: [TData | undefined];
}>();

const open = defineModel<boolean>('open', { default: false });
</script>

<template>
  <UiAlertDialog v-model:open="open">
    <UiAlertDialogTrigger
      v-if="trigger"
      as-child
    >
      <slot />
    </UiAlertDialogTrigger>
    <UiAlertDialogContent>
      <UiAlertDialogHeader v-if="!hideTitle || !hideDescription">
        <UiAlertDialogTitle v-if="!hideTitle">
          <slot name="title" />
        </UiAlertDialogTitle>
        <UiAlertDescription v-if="!hideDescription">
          <slot name="description" />
        </UiAlertDescription>
      </UiAlertDialogHeader>

      <UiAlertDialogFooter v-if="!hideCancel || !hideAction">
        <UiAlertDialogCancel v-if="!hideCancel">
          <slot name="cancel">
            {{ $t("common.buttons.cancel") }}
          </slot>
        </UiAlertDialogCancel>
        <UiAlertDialogAction
          v-if="!hideAction"
          @click="() => $emit('onConfirm', data)"
        >
          <slot name="action">
            {{ $t("common.buttons.confirm") }}
          </slot>
        </UiAlertDialogAction>
      </UiAlertDialogFooter>
    </UiAlertDialogContent>
  </UiAlertDialog>
</template>
