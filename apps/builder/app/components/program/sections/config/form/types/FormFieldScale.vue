<script setup lang="ts">
import type { Language } from '@kanopa/types';

defineProps<{
  pageIndex: number;
  fieldIndex: number;
  lang: Language;
}>();
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-3">
      <UiFormField
        v-slot="{ componentField }"
        :name="`pages[${pageIndex}].fields[${fieldIndex}].scaleMin`"
      >
        <UiFormItem class="flex-1">
          <UiFormLabel>{{ $t("fields.form.scale-min") }}</UiFormLabel>
          <UiFormControl>
            <UiNumberField
              v-bind="componentField"
              :min="0"
            >
              <UiNumberFieldContent>
                <UiNumberFieldInput />
              </UiNumberFieldContent>
            </UiNumberField>
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-slot="{ componentField }"
        :name="`pages[${pageIndex}].fields[${fieldIndex}].scaleMax`"
      >
        <UiFormItem class="flex-1">
          <UiFormLabel>{{ $t("fields.form.scale-max") }}</UiFormLabel>
          <UiFormControl>
            <UiNumberField
              v-bind="componentField"
              :min="0"
            >
              <UiNumberFieldContent>
                <UiNumberFieldInput />
              </UiNumberFieldContent>
            </UiNumberField>
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
    </div>

    <div class="flex items-center gap-3">
      <UiFormField
        v-slot="{ componentField }"
        :name="`pages[${pageIndex}].fields[${fieldIndex}].scaleMinLabel.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.form.scale-min-label', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-slot="{ componentField }"
        :name="`pages[${pageIndex}].fields[${fieldIndex}].scaleMaxLabel.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.form.scale-max-label', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
    </div>
  </div>
</template>
