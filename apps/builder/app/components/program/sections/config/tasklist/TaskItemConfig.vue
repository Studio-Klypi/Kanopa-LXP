<script setup lang="ts">
import { Check, Trash } from '@lucide/vue';
import type { Language } from '@kanopa/types';

defineProps<{
  index: number;
  lang: Language;
  required: boolean;
}>();

defineEmits<{
  'update:required': [number];
  'validate': [];
  'remove': [number];
}>();
</script>

<template>
  <UiCard class="flex-1 py-4 gap-4">
    <UiCardContent class="flex flex-col gap-4 px-4">
      <div class="flex items-end justify-between gap-3">
        <UiFormField
          v-slot="{ componentField }"
          :name="`tasks[${index}].label.${lang}`"
        >
          <UiFormItem class="w-full">
            <UiFormLabel>{{ $t('fields.task.label', { lang }) }}</UiFormLabel>
            <UiFormControl>
              <UiInput v-bind="componentField" />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>

        <div class="flex items-center gap-1 shrink-0">
          <UiBadge
            :variant="required ? 'default' : 'secondary'"
            class="cursor-pointer"
            @click="() => $emit('update:required', index)"
          >
            {{ $t(`common.labels.${required ? "required" : "optional"}`) }}
          </UiBadge>

          <UiTooltip>
            <UiTooltipTrigger as-child>
              <UiButton
                variant="outline"
                size="icon-sm"
                @click="() => $emit('validate')"
              >
                <Check />
              </UiButton>
            </UiTooltipTrigger>
            <UiTooltipContent>
              <p>{{ $t("common.buttons.validate") }}</p>
            </UiTooltipContent>
          </UiTooltip>
          <UiTooltip>
            <UiTooltipTrigger as-child>
              <UiButton
                variant="softDestructive"
                size="icon-sm"
                @click="() => $emit('remove', index)"
              >
                <Trash />
              </UiButton>
            </UiTooltipTrigger>
            <UiTooltipContent>
              <p>{{ $t("common.buttons.delete.default") }}</p>
            </UiTooltipContent>
          </UiTooltip>
        </div>
      </div>

      <UiFormField
        v-slot="{ componentField }"
        :name="`tasks[${index}].description.${lang}`"
      >
        <UiFormItem>
          <UiFormLabel>{{ $t('fields.task.description', { lang }) }}</UiFormLabel>
          <UiFormControl>
            <UiTextarea
              v-bind="componentField"
              class="h-24 resize-none"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
    </UiCardContent>
  </UiCard>
</template>
