<script setup lang="ts">
import type {
  Content,
  Nullable,
  Section,
  SectionForm,
  Stage,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  formConfigExtForm,
  type FormConfigExtPayload,
} from '~/types/forms/sections/extended-config/form-config.ext.form.ts';

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;
const config = computed<Nullable<SectionForm>>(
  () => section.value.config as Nullable<SectionForm>,
);

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(formConfigExtForm),
  initialValues: {
    allowEdit: config.value?.allowEdit ?? false,
  },
});

const { status } = useAutosave(
  () => form.values,
  async values =>
    store.updateSectionConfig(
      stage.value.id,
      content.value.id,
      section.value.id,
      values,
    ),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) =>
          valid ? (form.values as FormConfigExtPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <UiFormField
      v-slot="{ componentField }"
      name="allowEdit"
    >
      <UiFormItem class="flex items-center justify-between">
        <UiFormLabel>{{ $t("fields.form.allow-edit") }}</UiFormLabel>
        <UiFormControl>
          <UiSwitch
            :model-value="componentField.modelValue"
            @update:model-value="componentField['onUpdate:modelValue']"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
