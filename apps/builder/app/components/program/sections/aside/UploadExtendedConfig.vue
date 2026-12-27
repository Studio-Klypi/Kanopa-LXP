<script setup lang="ts">
import {
  type Content,
  FileCategory,
  type Section,
  type SectionUpload,
  type Stage,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  uploadConfigExtForm,
  type UploadConfigExtPayload,
} from '~/types/forms/sections/extended-config/upload-config.ext.form.ts';

const documentTypes = Object.values(FileCategory);

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;

const config = computed(() => (section.value.config as SectionUpload) ?? null);

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(uploadConfigExtForm),
  initialValues: {
    acceptedTypes: config.value?.acceptedTypes ?? [],
    maxFiles: config.value?.maxFiles ?? 1,
    maxSizeMb: config.value?.maxSizeMb ?? 10,
  },
  keepValuesOnUnmount: true,
});

function includes(type: FileCategory) {
  return form.values.acceptedTypes?.includes(type);
}
function toggleType(type: FileCategory) {
  const existingTypes = form.values.acceptedTypes ?? [];
  if (existingTypes.includes(type))
    form.setFieldValue(
      'acceptedTypes',
      existingTypes.filter(t => t !== type),
    );
  else form.setFieldValue('acceptedTypes', [...existingTypes, type]);
}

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
          valid ? (form.values as UploadConfigExtPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <UiFormField name="acceptedTypes">
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.accepted-types") }}</UiFormLabel>

        <div class="flex items-center gap-2 flex-wrap">
          <div
            v-for="type in documentTypes"
            :key="type"
            class="flex items-center gap-2 py-1.5 px-3 rounded-full border"
          >
            <UiCheckbox
              :id="type"
              :model-value="includes(type)"
              @update:model-value="() => toggleType(type)"
            />
            <UiLabel :for="type">
              {{ $t(`common.file-categories.${type}`, 2) }}
            </UiLabel>
          </div>
        </div>

        <UiFormDescription v-if="form.values.acceptedTypes?.length === 0">
          {{ $t("program.content.sections.upload.no-types-caption") }}
        </UiFormDescription>
      </UiFormItem>
    </UiFormField>

    <div class="flex items-center gap-2">
      <UiFormField
        v-slot="{ componentField }"
        name="maxFiles"
      >
        <UiFormItem>
          <UiFormLabel>{{ $t("fields.max-files") }}</UiFormLabel>
          <UiNumberField
            v-bind="componentField"
            :default-value="1"
            :min="1"
            :max="20"
          >
            <UiNumberFieldContent>
              <UiFormControl>
                <UiNumberFieldInput />
              </UiFormControl>

              <UiNumberFieldIncrement />
              <UiNumberFieldDecrement />
            </UiNumberFieldContent>
          </UiNumberField>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-slot="{ componentField }"
        name="maxSizeMb"
      >
        <UiFormItem>
          <UiFormLabel>{{ $t("fields.max-size") }}</UiFormLabel>
          <UiNumberField
            v-bind="componentField"
            :default-value="10"
            :min="1"
            :max="100"
          >
            <UiNumberFieldContent>
              <UiFormControl>
                <UiNumberFieldInput />
              </UiFormControl>
              <UiNumberFieldIncrement />
              <UiNumberFieldDecrement />
            </UiNumberFieldContent>
          </UiNumberField>
        </UiFormItem>
      </UiFormField>
    </div>
  </div>
</template>
