<script setup lang="ts">
import { UnlockConditionType } from '@kanopa/types';
import { Calendar, CheckCheck, Plus } from '@lucide/vue';

const props = defineProps<{
  hasRelativeDays: boolean;
}>();
const emit = defineEmits<{
  add: [UnlockConditionType];
}>();

const iconByType = {
  [UnlockConditionType.RelativeDays]: Calendar,
  [UnlockConditionType.Completion]: CheckCheck,
};
const conditionTypes = computed(() =>
  Object.values(UnlockConditionType).filter(
    type => type !== UnlockConditionType.RelativeDays || !props.hasRelativeDays,
  ),
);
</script>

<template>
  <UiDropdownMenu>
    <UiDropdownMenuTrigger as-child>
      <UiButton
        variant="dashed"
        size="sm"
        class="self-start"
      >
        <Plus />
        {{ $t("common.buttons.add.condition") }}
      </UiButton>
    </UiDropdownMenuTrigger>

    <UiDropdownMenuContent align="start">
      <UiDropdownMenuGroup>
        <UiDropdownMenuItem
          v-for="type in conditionTypes"
          :key="type"
          @click="() => emit('add', type)"
        >
          <component :is="iconByType[type]" />

          <div class="flex flex-col gap-0">
            <p>{{ $t(`common.conditions.${type}.title`) }}</p>
            <span class="text-xs text-muted-foreground">
              {{ $t(`common.conditions.${type}.description`) }}
            </span>
          </div>
        </UiDropdownMenuItem>
      </UiDropdownMenuGroup>
    </UiDropdownMenuContent>
  </UiDropdownMenu>
</template>
