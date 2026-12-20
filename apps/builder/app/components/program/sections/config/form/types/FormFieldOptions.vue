<script setup lang="ts">
import { Plus, Trash } from '@lucide/vue';
import { type Language, FormFieldType, TranslationUtils } from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import type {
  FormConfigPayload,
  FormConfigValues,
} from '~/types/forms/sections/config/form-config.form.ts';

const props = defineProps<{
  pageIndex: number;
  fieldIndex: number;
  lang: Language;
  form: FormContext<FormConfigValues, FormConfigPayload>;
}>();

const field = computed(
  () => props.form.values.pages?.[props.pageIndex]?.fields?.[props.fieldIndex],
);
const options = computed(() => field.value?.options ?? []);
// purely decorative preview of how this option will render to learners —
// not interactive, there is no "correct answer" concept in a form field
const isMultiple = computed(
  () => field.value?.type === FormFieldType.MultipleChoice,
);

function updateOptions(next: typeof options.value) {
  const pages = [...(props.form.values.pages ?? [])];
  const page = pages[props.pageIndex];
  const currentField = page?.fields?.[props.fieldIndex];
  if (!page || !currentField) return;

  const fields = [...page.fields];
  fields[props.fieldIndex] = { ...currentField, options: next };
  pages[props.pageIndex] = { ...page, fields };
  props.form.setFieldValue('pages', pages);
}

function addOption() {
  updateOptions([
    ...options.value,
    { label: TranslationUtils.buildTranslation() },
  ]);
}

function removeOption(optionIndex: number) {
  const next = [...options.value];
  next.splice(optionIndex, 1);
  updateOptions(next);
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <div
      v-for="(option, optionIndex) in options"
      :key="option.lineageId ?? `tmp_option_${optionIndex}`"
      class="flex items-center gap-2"
    >
      <span
        class="shrink-0 size-4 border border-input"
        :class="isMultiple ? 'rounded-[4px]' : 'rounded-full'"
      />

      <UiFormField
        v-slot="{ componentField }"
        :name="`pages[${pageIndex}].fields[${fieldIndex}].options[${optionIndex}].label.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.form.option', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiButton
        variant="ghost"
        size="icon-sm"
        @click="() => removeOption(optionIndex)"
      >
        <Trash />
      </UiButton>
    </div>

    <UiButton
      variant="dashed"
      size="sm"
      class="self-start"
      @click="addOption"
    >
      <Plus />
      {{ $t("common.buttons.add.option") }}
    </UiButton>
  </div>
</template>
