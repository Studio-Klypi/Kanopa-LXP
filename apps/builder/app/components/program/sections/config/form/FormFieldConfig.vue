<script setup lang="ts">
import { type Language, FormFieldType } from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import type {
  FormConfigPayload,
  FormConfigValues,
} from '~/types/forms/sections/config/form-config.form.ts';
import FormFieldOptions from '~/components/program/sections/config/form/types/FormFieldOptions.vue';
import FormFieldScale from '~/components/program/sections/config/form/types/FormFieldScale.vue';
import FormFieldNumber from '~/components/program/sections/config/form/types/FormFieldNumber.vue';

const props = defineProps<{
  pageIndex: number;
  fieldIndex: number;
  lang: Language;
  form: FormContext<FormConfigValues, FormConfigPayload>;
}>();

const CHOICE_TYPES = [
  FormFieldType.SingleChoice,
  FormFieldType.MultipleChoice,
  FormFieldType.Dropdown,
];

const field = computed(
  () => props.form.values.pages?.[props.pageIndex]?.fields?.[props.fieldIndex],
);
const isChoice = computed(
  () => !!field.value && CHOICE_TYPES.includes(field.value.type),
);
const isScale = computed(() => field.value?.type === FormFieldType.Scale);
const isNumber = computed(() => field.value?.type === FormFieldType.Number);
</script>

<template>
  <UiCardContent class="flex flex-col gap-3 p-4">
    <UiFormField
      v-slot="{ componentField }"
      :name="`pages[${pageIndex}].fields[${fieldIndex}].label.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.form.label', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiInput v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      :name="`pages[${pageIndex}].fields[${fieldIndex}].help.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.form.help', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiInput v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <FormFieldOptions
      v-if="isChoice"
      :page-index="pageIndex"
      :field-index="fieldIndex"
      :lang="lang"
      :form="form"
    />
    <FormFieldScale
      v-else-if="isScale"
      :page-index="pageIndex"
      :field-index="fieldIndex"
      :lang="lang"
      :form="form"
    />
    <FormFieldNumber
      v-else-if="isNumber"
      :page-index="pageIndex"
      :field-index="fieldIndex"
    />
  </UiCardContent>
</template>
