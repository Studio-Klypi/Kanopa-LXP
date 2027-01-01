<script setup lang="ts">
import { FormFieldScaleTemplate, type Language, TranslationUtils } from '@kanopa/types';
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

const { t } = useI18n();

// `scaleTemplate` is persisted (not just applied once): it also conditions how
// the scale gets displayed to learners, so it must survive a reload of the builder.
const CUSTOM = 'custom';
const SCALE_PRESETS: Record<FormFieldScaleTemplate, { min: number; max: number }> = {
  [FormFieldScaleTemplate.Satisfaction]: { min: 1, max: 5 },
  [FormFieldScaleTemplate.Numeric]: { min: 0, max: 10 },
  [FormFieldScaleTemplate.Evaluation]: { min: 1, max: 10 },
  [FormFieldScaleTemplate.Alphabetic]: { min: 1, max: 5 },
};

function applyTemplate(template: FormFieldScaleTemplate | typeof CUSTOM) {
  const base = `pages[${props.pageIndex}].fields[${props.fieldIndex}]`;
  props.form.setFieldValue(`${base}.scaleTemplate`, template === CUSTOM ? null : template);

  if (template === CUSTOM) return;

  const { min, max } = SCALE_PRESETS[template];
  const field
    = props.form.values.pages?.[props.pageIndex]?.fields?.[props.fieldIndex];

  props.form.setFieldValue(`${base}.scaleMin`, min);
  props.form.setFieldValue(`${base}.scaleMax`, max);
  props.form.setFieldValue(
    `${base}.scaleMinLabel`,
    TranslationUtils.buildTranslation({
      ...field?.scaleMinLabel,
      [props.lang]: t(`fields.form.scale-presets.${template}.min`, {}, { locale: props.lang }),
    }),
  );
  props.form.setFieldValue(
    `${base}.scaleMaxLabel`,
    TranslationUtils.buildTranslation({
      ...field?.scaleMaxLabel,
      [props.lang]: t(`fields.form.scale-presets.${template}.max`, {}, { locale: props.lang }),
    }),
  );
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <UiFormField
      v-slot="{ componentField }"
      :name="`pages[${pageIndex}].fields[${fieldIndex}].scaleTemplate`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.form.scale-template") }}</UiFormLabel>
        <UiFormControl>
          <UiSelect
            :model-value="componentField.modelValue ?? CUSTOM"
            @update:model-value="(value) => applyTemplate(value as FormFieldScaleTemplate | typeof CUSTOM)"
          >
            <UiSelectTrigger class="w-full">
              <UiSelectValue />
            </UiSelectTrigger>
            <UiSelectContent>
              <UiSelectItem :value="CUSTOM">
                {{ $t("fields.form.scale-presets.custom.label") }}
              </UiSelectItem>
              <UiSelectItem
                v-for="preset in Object.values(FormFieldScaleTemplate)"
                :key="preset"
                :value="preset"
              >
                {{ $t(`fields.form.scale-presets.${preset}.label`) }}
              </UiSelectItem>
            </UiSelectContent>
          </UiSelect>
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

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
          <UiFormLabel>{{ $t('fields.form.scale-min-label', { lang }) }}</UiFormLabel>
          <UiFormControl>
            <UiInput v-bind="componentField" />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-slot="{ componentField }"
        :name="`pages[${pageIndex}].fields[${fieldIndex}].scaleMaxLabel.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormLabel>{{ $t('fields.form.scale-max-label', { lang }) }}</UiFormLabel>
          <UiFormControl>
            <UiInput v-bind="componentField" />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
    </div>
  </div>
</template>
