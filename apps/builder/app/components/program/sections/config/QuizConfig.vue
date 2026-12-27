<script setup lang="ts">
import { GripVertical, Plus } from '@lucide/vue';
import {
  Language,
  type Nullable,
  QuizQuestionType,
  type SectionQuiz,
  type Translation,
  TranslationUtils,
} from '@kanopa/types';
import QuizQuestionConfig from '~/components/program/sections/config/quiz/QuizQuestionConfig.vue';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  quizConfigForm,
  type QuizConfigPayload,
} from '~/types/forms/sections/config/quiz-config.form.ts';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionQuiz>;
}>();

const questionTypes = Object.values(QuizQuestionType);

const selectedQuestionIndex = ref<number>(-1);

const store = useProgram();
const { lang } = storeToRefs(store);
const { t } = useI18n();

function translateInEveryLanguage(key: string): Translation {
  return Object.fromEntries(
    Object.values(Language).map(l => [l, t(key, {}, { locale: l })]),
  ) as Translation;
}

function defaultOptions(type: QuizQuestionType) {
  if (type !== QuizQuestionType.TrueFalse) return [];

  return [
    {
      label: translateInEveryLanguage('common.quiz-option.true'),
      isCorrect: true,
    },
    {
      label: translateInEveryLanguage('common.quiz-option.false'),
      isCorrect: false,
    },
  ];
}

const form = useForm({
  validationSchema: toTypedSchema(quizConfigForm),
  initialValues: {
    questions:
      props.config?.questions.map(q => ({
        lineageId: q.lineageId,
        type: q.type,
        prompt: q.prompt,
        required: q.required,
        assetId: q.asset?.id ?? null,
        imageAlt: q.imageAlt ?? null,
        options: q.options.map(o => ({
          lineageId: o.lineageId,
          label: o.label,
          isCorrect: o.isCorrect,
        })),
      })) ?? [],
  },
  keepValuesOnUnmount: true,
});

function addQuestion(type: QuizQuestionType) {
  const newQuestion = {
    type,
    prompt: TranslationUtils.buildTranslation(),
    required: true,
    assetId: null,
    imageAlt: null,
    options: defaultOptions(type),
  };

  form.setFieldValue('questions', [
    ...(form.values.questions ?? []),
    newQuestion,
  ]);
}
function changeQuestionType(index: number, type: QuizQuestionType) {
  const questions = [...(form.values.questions ?? [])];
  const question = questions[index];
  if (!question) return;

  questions[index] = { ...question, type, options: defaultOptions(type) };
  form.setFieldValue('questions', questions);
}
function removeQuestion(index: number) {
  const questions = [...(form.values.questions ?? [])];
  questions.splice(index, 1);
  if (index === selectedQuestionIndex.value) selectedQuestionIndex.value = -1;
  form.setFieldValue('questions', questions);
}

const { status } = useAutosave(
  () => form.values,
  async values =>
    store.updateSectionConfig(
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
          valid ? (form.values as QuizConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <AutosaveError :status="status" />

    <UiCard
      v-for="(question, index) in form.values.questions"
      :key="question.lineageId ?? `tmp_question_${index}`"
      class="py-0 gap-0"
    >
      <UiCardHeader
        class="flex flex-row items-center p-4"
        @click="
          () =>
            (selectedQuestionIndex
              = selectedQuestionIndex === index ? -1 : index)
        "
      >
        <GripVertical class="size-3.5 text-muted-foreground" />

        <p class="text-sm text-muted-foreground font-medium">
          {{
            $t("common.labels.question", index + 1, {
              named: { index: index + 1 },
            })
          }}
        </p>

        <p
          v-if="form.values.questions?.[index]?.prompt[lang]"
          class="truncate"
        >
          {{ form.values.questions?.[index]?.prompt[lang] }}
        </p>

        <UiFormField
          v-slot="{ componentField }"
          :name="`questions[${index}].type`"
        >
          <UiFormItem class="ml-auto">
            <UiSelect
              :model-value="componentField.modelValue"
              @update:model-value="
                (value) => changeQuestionType(index, value as QuizQuestionType)
              "
            >
              <UiFormControl>
                <UiSelectTrigger>
                  <UiSelectValue />
                </UiSelectTrigger>
              </UiFormControl>
              <UiSelectContent align="end">
                <UiSelectItem
                  v-for="type in questionTypes"
                  :key="type"
                  :value="type"
                >
                  {{ $t(`common.quiz-question-type.${type}`) }}
                </UiSelectItem>
              </UiSelectContent>
            </UiSelect>
          </UiFormItem>
        </UiFormField>
      </UiCardHeader>

      <template v-if="selectedQuestionIndex === index">
        <QuizQuestionConfig
          :index="selectedQuestionIndex"
          :lang
          :form
          :asset="config?.questions[selectedQuestionIndex]?.asset"
          @validate="() => (selectedQuestionIndex = -1)"
          @remove="removeQuestion"
        />

        <UiCardFooter class="px-4 pb-4 justify-end">
          <UiFormField
            v-slot="{ componentField }"
            :name="`questions[${index}].required`"
          >
            <UiFormItem class="space-y-0 flex items-center gap-2">
              <UiFormLabel>{{ $t("fields.quiz.required") }}</UiFormLabel>
              <UiFormControl>
                <UiSwitch
                  :model-value="componentField.modelValue"
                  @update:model-value="componentField['onUpdate:modelValue']"
                />
              </UiFormControl>
            </UiFormItem>
          </UiFormField>
        </UiCardFooter>
      </template>
    </UiCard>

    <UiDropdownMenu>
      <UiDropdownMenuTrigger as-child>
        <UiButton
          variant="outline"
          size="sm"
          class="self-start"
        >
          <Plus />
          {{ $t("common.buttons.add.question") }}
        </UiButton>
      </UiDropdownMenuTrigger>
      <UiDropdownMenuContent align="start">
        <UiDropdownMenuItem
          v-for="type in questionTypes"
          :key="type"
          @click="() => addQuestion(type)"
        >
          {{ $t(`common.quiz-question-type.${type}`) }}
        </UiDropdownMenuItem>
      </UiDropdownMenuContent>
    </UiDropdownMenu>
  </div>
</template>
