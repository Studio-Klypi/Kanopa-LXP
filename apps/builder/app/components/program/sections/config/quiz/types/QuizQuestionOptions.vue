<script setup lang="ts">
import { Plus, Trash } from '@lucide/vue';
import {
  type Language,
  QuizQuestionType,
  TranslationUtils,
} from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import type {
  QuizConfigPayload,
  QuizConfigValues,
} from '~/types/forms/sections/config/quiz-config.form.ts';

const props = defineProps<{
  index: number;
  lang: Language;
  form: FormContext<QuizConfigValues, QuizConfigPayload>;
}>();

const question = computed(() => props.form.values.questions?.[props.index]);
const options = computed(() => question.value?.options ?? []);
const isTrueFalse = computed(
  () => question.value?.type === QuizQuestionType.TrueFalse,
);
const isMultipleChoice = computed(
  () => question.value?.type === QuizQuestionType.MultipleChoice,
);
const correctOptionIndex = computed(() =>
  options.value.findIndex(option => option.isCorrect),
);

function updateOptions(next: typeof options.value) {
  const questions = [...(props.form.values.questions ?? [])];
  const current = questions[props.index];
  if (!current) return;

  questions[props.index] = { ...current, options: next };
  props.form.setFieldValue('questions', questions);
}

function selectCorrectOption(optionIndex: number) {
  updateOptions(
    options.value.map((option, i) => ({
      ...option,
      isCorrect: i === optionIndex,
    })),
  );
}

function toggleOptionCorrect(optionIndex: number) {
  updateOptions(
    options.value.map((option, i) =>
      i === optionIndex ? { ...option, isCorrect: !option.isCorrect } : option,
    ),
  );
}

function addOption() {
  updateOptions([
    ...options.value,
    { label: TranslationUtils.buildTranslation(), isCorrect: false },
  ]);
}

function removeOption(optionIndex: number) {
  const next = [...options.value];
  next.splice(optionIndex, 1);
  updateOptions(next);
}
</script>

<template>
  <UiRadioGroup
    v-if="!isMultipleChoice"
    :model-value="String(correctOptionIndex)"
    class="gap-1"
    @update:model-value="(value) => selectCorrectOption(Number(value))"
  >
    <div
      v-for="(option, optionIndex) in options"
      :key="option.lineageId ?? `tmp_option_${optionIndex}`"
      class="flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 transition-colors"
      :class="{
        'border-primary/40 bg-primary/10': option.isCorrect,
      }"
    >
      <UiRadioGroupItem :value="String(optionIndex)" />

      <p
        v-if="isTrueFalse"
        class="flex-1 text-sm"
      >
        {{ option.label[lang] }}
      </p>
      <template v-else>
        <UiFormField
          v-slot="{ componentField }"
          :name="`questions[${index}].options[${optionIndex}].label.${lang}`"
        >
          <UiFormItem class="flex-1">
            <UiFormControl>
              <UiInput
                v-bind="componentField"
                :placeholder="$t('fields.quiz.option', { lang })"
              />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>

        <UiButton
          variant="ghost"
          size="icon-sm"
          @click="() => removeOption(optionIndex)"
        >
          <Trash />
        </UiButton>
      </template>
    </div>
  </UiRadioGroup>

  <div
    v-else
    class="flex flex-col gap-1"
  >
    <div
      v-for="(option, optionIndex) in options"
      :key="option.lineageId ?? `tmp_option_${optionIndex}`"
      class="flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 transition-colors"
      :class="{
        'border-primary/40 bg-primary/10': option.isCorrect,
      }"
    >
      <UiCheckbox
        :model-value="option.isCorrect"
        @update:model-value="() => toggleOptionCorrect(optionIndex)"
      />

      <UiFormField
        v-slot="{ componentField }"
        :name="`questions[${index}].options[${optionIndex}].label.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.quiz.option', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiButton
        variant="ghost"
        size="icon-sm"
        @click="() => removeOption(optionIndex)"
      >
        <Trash />
      </UiButton>
    </div>
  </div>

  <UiButton
    v-if="!isTrueFalse"
    variant="outline"
    size="sm"
    class="self-start"
    @click="addOption"
  >
    <Plus />
    {{ $t("common.buttons.add.option") }}
  </UiButton>
</template>
