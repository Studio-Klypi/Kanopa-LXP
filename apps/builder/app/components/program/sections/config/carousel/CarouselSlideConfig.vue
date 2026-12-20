<script setup lang="ts">
import { Check, Trash } from '@lucide/vue';
import type { Language } from '@kanopa/types';

defineProps<{
  index: number;
  lang: Language;
}>();

defineEmits<{
  validate: [];
  remove: [number];
}>();
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-end gap-2">
      <UiFormField
        v-slot="{ componentField }"
        :name="`slides[${index}].title.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormLabel>{{ $t("fields.title") }}</UiFormLabel>
          <UiFormControl>
            <UiInput v-bind="componentField" />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            variant="outline"
            size="icon"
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
            size="icon"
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

    <UiFormField
      v-slot="{ componentField }"
      :name="`slides[${index}].body.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.description") }}</UiFormLabel>
        <UiFormControl>
          <UiMarkdownEditor
            v-bind="componentField"
            class="min-h-24 resize-none"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
