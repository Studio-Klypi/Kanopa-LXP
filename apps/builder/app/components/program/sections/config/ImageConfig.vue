<script setup lang="ts">
import type { Nullable, SectionImage } from '@kanopa/types';
import { AssetPurpose } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type ImageConfigPayload,
  imageConfigSchema,
} from '~/types/forms/sections/config/image-config.form.ts';
import AssetField from '@kanopa/design/app/components/storage/AssetField.vue';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionImage>;
}>();

const store = useProgram();
const { lang } = storeToRefs(store);

const form = useForm({
  validationSchema: toTypedSchema(imageConfigSchema),
  initialValues: {
    assetId: props.config?.asset?.id ?? null,
    alt: props.config?.alt ?? null,
    caption: props.config?.caption ?? null,
    decorative: props.config?.decorative ?? false,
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
          valid ? (form.values as ImageConfigPayload) : valid,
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
            :purpose="AssetPurpose.SectionImage"
            @update:model-value="handleChange"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      name="decorative"
    >
      <UiFormItem class="flex items-center gap-2 space-y-0">
        <UiFormControl>
          <UiSwitch
            :model-value="componentField.modelValue"
            @update:model-value="componentField['onUpdate:modelValue']"
          />
        </UiFormControl>
        <UiFormLabel>{{ $t('fields.image.decorative') }}</UiFormLabel>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-if="!form.values.decorative"
      v-slot="{ componentField }"
      :name="`alt.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.image.alt', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiInput v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      :name="`caption.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.image.caption', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiInput v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
