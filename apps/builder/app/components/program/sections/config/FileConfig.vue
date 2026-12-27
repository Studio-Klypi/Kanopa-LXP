<script setup lang="ts">
import type { Nullable, SectionFile } from '@kanopa/types';
import { AssetPurpose } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type FileConfigPayload,
  fileConfigSchema,
} from '~/types/forms/sections/config/file-config.form.ts';
import AssetField from '@kanopa/design/app/components/storage/AssetField.vue';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionFile>;
}>();

const store = useProgram();
const { lang } = storeToRefs(store);

const form = useForm({
  validationSchema: toTypedSchema(fileConfigSchema),
  initialValues: {
    assetId: props.config?.asset?.id ?? null,
    label: props.config?.label ?? null,
    description: props.config?.description ?? null,
    allowDownload: props.config?.allowDownload ?? true,
  },
  keepValuesOnUnmount: true,
});

const { status } = useAutosave(
  () => form.values,
  async values =>
    await store.updateSectionConfig(
      props.stageId,
      props.contentId,
      props.sectionId,
      values,
    ),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) =>
          valid ? (form.values as FileConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <UiFormField
      v-slot="{ value, handleChange }"
      name="assetId"
    >
      <UiFormItem>
        <UiFormControl>
          <AssetField
            :model-value="value || null"
            :asset="config?.asset"
            :purpose="AssetPurpose.SectionFile"
            @update:model-value="handleChange"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      :name="`label.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.file.label', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiInput v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      :name="`description.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.file.description', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiTextarea
            v-bind="componentField"
            class="min-h-20 resize-none"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      name="allowDownload"
    >
      <UiFormItem class="flex items-center gap-2 space-y-0">
        <UiFormControl>
          <UiSwitch
            :model-value="componentField.modelValue"
            @update:model-value="componentField['onUpdate:modelValue']"
          />
        </UiFormControl>
        <UiFormLabel>{{ $t('fields.file.allow-download') }}</UiFormLabel>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
