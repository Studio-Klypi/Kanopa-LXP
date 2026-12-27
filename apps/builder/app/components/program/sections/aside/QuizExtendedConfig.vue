<script setup lang="ts">
import type {
  Content,
  Nullable,
  Section,
  SectionQuiz,
  Stage,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  quizConfigExtForm,
  type QuizConfigExtPayload,
} from '~/types/forms/sections/extended-config/quiz-config.ext.form.ts';

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;
const config = computed<Nullable<SectionQuiz>>(
  () => section.value.config as Nullable<SectionQuiz>,
);

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(quizConfigExtForm),
  initialValues: {
    shuffleQuestions: config.value?.shuffleQuestions ?? false,
    shuffleOptions: config.value?.shuffleOptions ?? false,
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
          valid ? (form.values as QuizConfigExtPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <UiFormField
      v-slot="{ componentField }"
      name="shuffleQuestions"
    >
      <UiFormItem class="flex items-center justify-between">
        <UiFormLabel>{{ $t("fields.quiz.shuffle-questions") }}</UiFormLabel>
        <UiFormControl>
          <UiSwitch
            :model-value="componentField.modelValue"
            @update:model-value="componentField['onUpdate:modelValue']"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      name="shuffleOptions"
    >
      <UiFormItem class="flex items-center justify-between">
        <UiFormLabel>{{ $t("fields.quiz.shuffle-options") }}</UiFormLabel>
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
