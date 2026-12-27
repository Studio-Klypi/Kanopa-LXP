<script setup lang="ts">
import {
  type Content,
  type Section,
  type SectionTimeline,
  type Stage,
  TimelineOrientation,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  timelineConfigExtForm,
  type TimelineConfigExtPayload,
} from '~/types/forms/sections/extended-config/timeline-config.ext.form.ts';

const orientations = Object.values(TimelineOrientation);

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(timelineConfigExtForm),
  initialValues: {
    orientation:
      (section.value.config as SectionTimeline)?.orientation
      ?? TimelineOrientation.Vertical,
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
          valid ? (form.values as TimelineConfigExtPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <UiFormField
      v-slot="{ componentField }"
      name="orientation"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.orientation") }}</UiFormLabel>
        <UiTabs
          :model-value="componentField.modelValue"
          @update:model-value="componentField['onUpdate:modelValue']"
        >
          <UiTabsList class="w-full">
            <UiTabsTrigger
              v-for="orientation in orientations"
              :key="orientation"
              :value="orientation"
            >
              {{ $t(`common.orientation.${orientation}`, 2) }}
            </UiTabsTrigger>
          </UiTabsList>
        </UiTabs>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
