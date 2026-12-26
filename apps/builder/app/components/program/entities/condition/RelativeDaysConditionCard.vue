<script setup lang="ts">
import type { UnlockCondition } from '@kanopa/types';
import { Calendar, X } from '@lucide/vue';
import { watchDebounced } from '@vueuse/core';

const props = defineProps<{
  condition: UnlockCondition;
  stageId: string;
  contentId?: string;
}>();

const store = useProgram();
const { loading } = storeToRefs(store);

const days = ref(props.condition.days ?? 0);
watch(
  () => props.condition.days,
  (value) => {
    if (value !== null && value !== days.value) days.value = value;
  },
);

function handleDaysInput(value?: string | number) {
  days.value = value ? Number(value) || 0 : 0;
}

watchDebounced(
  days,
  async (value) => {
    if (value === props.condition.days) return;
    await store.updateCondition(
      { stageId: props.stageId, contentId: props.contentId },
      props.condition.id,
      { days: value },
    );
  },
  { debounce: 500 },
);

function handleRemove() {
  store.deleteCondition(
    { stageId: props.stageId, contentId: props.contentId },
    props.condition.id,
  );
}

const example = computed(() => {
  const start = new Date(new Date().getFullYear(), 0, 12);
  const end = new Date(start);
  end.setDate(end.getDate() + (days.value || 0));
  return $t('program.conditions.relative-days.example', {
    start: useFormattedDate(start, 'd MMMM'),
    end: useFormattedDate(end, 'd MMMM'),
  });
});
</script>

<template>
  <UiCard class="py-4 gap-3">
    <UiCardHeader class="px-4 flex flex-row items-center gap-2 space-y-0">
      <Calendar class="size-4" />
      <UiCardTitle class="flex-1 text-sm font-medium">
        {{ $t("common.conditions.relativeDays.title") }}
      </UiCardTitle>
      <UiButton
        variant="ghost"
        size="icon-xs"
        :disabled="loading.delete.condition.includes(condition.id)"
        @click="handleRemove"
      >
        <X />
      </UiButton>
    </UiCardHeader>

    <UiCardContent class="px-4 flex flex-col gap-2">
      <UiLabel>{{ $t("program.conditions.relative-days.from-label") }}</UiLabel>
      <div class="flex items-center divide-x rounded-md overflow-hidden border">
        <span
          class="h-9 px-3 bg-muted text-muted-foreground flex items-center text-sm"
        >
          {{ $t("program.conditions.relative-days.prefix") }}
        </span>
        <UiNumberField
          :model-value="days"
          :min="0"
          :default-value="1"
          class="w-full"
          @update:model-value="handleDaysInput"
        >
          <UiNumberFieldContent>
            <UiNumberFieldInput
              class="border-none! bg-none! rounded-0! text-left px-3"
            />
          </UiNumberFieldContent>
        </UiNumberField>
      </div>
      <p class="text-sm">
        {{ $t("program.conditions.relative-days.suffix") }}
      </p>
      <p class="text-xs text-muted-foreground">
        {{ example }}
      </p>
    </UiCardContent>
  </UiCard>
</template>
