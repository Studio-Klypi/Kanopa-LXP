<script setup lang="ts">
import {
  type Content,
  LinkDisplay,
  LinkTarget,
  type Section,
  type SectionLink,
  type Stage,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  linkConfigExtForm,
  type LinkConfigExtPayload,
} from '~/types/forms/sections/extended-config/link-config.ext.form.ts';

const displayOptions = Object.values(LinkDisplay);
const openOptions = Object.values(LinkTarget);

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(linkConfigExtForm),
  initialValues: {
    display: (section.value.config as SectionLink)?.display ?? LinkDisplay.Card,
    target: (section.value.config as SectionLink)?.target ?? LinkTarget.Blank,
  },
  keepValuesOnUnmount: true,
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
          valid ? (form.values as LinkConfigExtPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <UiFormField
      v-slot="{ componentField }"
      name="display"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.link-display") }}</UiFormLabel>
        <UiTabs
          :model-value="componentField.modelValue"
          @update:model-value="componentField['onUpdate:modelValue']"
        >
          <UiTabsList class="w-full">
            <UiTabsTrigger
              v-for="display in displayOptions"
              :key="display"
              :value="display"
            >
              {{ $t(`common.link-display.${display}`) }}
            </UiTabsTrigger>
          </UiTabsList>
        </UiTabs>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      name="target"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.link-target") }}</UiFormLabel>
        <UiTabs
          :model-value="componentField.modelValue"
          @update:model-value="componentField['onUpdate:modelValue']"
        >
          <UiTabsList class="w-full">
            <UiTabsTrigger
              v-for="target in openOptions"
              :key="target"
              :value="target"
            >
              {{ $t(`common.link-target.${target}`) }}
            </UiTabsTrigger>
          </UiTabsList>
        </UiTabs>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
