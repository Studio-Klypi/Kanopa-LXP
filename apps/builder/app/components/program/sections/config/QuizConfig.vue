<script setup lang="ts">
import { Plus } from '@lucide/vue';
import {
  type Nullable,
  QuizQuestionType,
  type SectionQuiz,
  type Translation,
  TranslationUtils,
} from '@kanopa/types';
import { type DragDropResult, useDropContainer } from '@kanopa/dnd';
import QuizQuestionItem from '~/components/program/sections/config/quiz/QuizQuestionItem.vue';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  quizConfigForm,
  type QuizConfigPayload,
  type QuizConfigValues,
} from '~/types/forms/sections/config/quiz-config.form.ts';

type Question = NonNullable<QuizConfigValues['questions']>[number];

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

// only seeds the language currently being edited — seeding every language would mark
// the field as "started" in languages the author never touched (translation-completeness
// tracking would then flag them as incomplete instead of simply not-started)
function defaultOptionLabel(key: string): Translation {
  return TranslationUtils.buildTranslation({
    [lang.value]: t(key, {}, { locale: lang.value }),
  } as Translation);
}

function defaultOptions(type: QuizQuestionType) {
  if (type !== QuizQuestionType.TrueFalse) return [];

  return [
    {
      label: defaultOptionLabel('common.quiz-option.true'),
      isCorrect: true,
    },
    {
      label: defaultOptionLabel('common.quiz-option.false'),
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

const questionsGroupId = `quiz-${props.sectionId}-questions`;
const questionsEl = ref<HTMLElement | null>(null);
const { insertionIndex: questionInsertionIndex } = useDropContainer<Question>(
  questionsEl,
  {
    groupId: questionsGroupId,
    containerId: 'questions',
    axis: 'vertical',
    onDrop: (result: DragDropResult<Question>) => {
      if (!result.to) return;
      const toIndex
        = result.from.index < result.to.index
          ? result.to.index - 1
          : result.to.index;

      const questions = [...(form.values.questions ?? [])];
      const selected
        = selectedQuestionIndex.value >= 0
          ? questions[selectedQuestionIndex.value]
          : null;

      const [moved] = questions.splice(result.from.index, 1);
      if (!moved) return;
      questions.splice(toIndex, 0, moved);

      form.setFieldValue('questions', questions);
      if (selected) selectedQuestionIndex.value = questions.indexOf(selected);
    },
  },
);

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

    <div
      ref="questionsEl"
      class="flex flex-col gap-3"
    >
      <QuizQuestionItem
        v-for="(question, index) in form.values.questions"
        :key="question.lineageId ?? `tmp_question_${index}`"
        :index
        :group-id="questionsGroupId"
        :show-placeholder-before="questionInsertionIndex === index"
        :open="selectedQuestionIndex === index"
        :lang
        :form
        :config
        @update:open="(value) => (selectedQuestionIndex = value ? index : -1)"
        @remove="removeQuestion"
        @change-type="(type) => changeQuestionType(index, type)"
      />
      <div
        v-if="questionInsertionIndex === (form.values.questions?.length ?? 0)"
        data-dnd-ignore="true"
        class="h-0.5 rounded-full bg-primary"
      />
    </div>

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
