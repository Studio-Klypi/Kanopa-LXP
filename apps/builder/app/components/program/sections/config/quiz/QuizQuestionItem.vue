<script setup lang="ts">
import { Check, GripVertical, Trash } from '@lucide/vue';
import {
  type Language,
  type Nullable,
  type SectionQuiz,
  QuizQuestionType,
} from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import { useDraggable } from '@kanopa/dnd';
import type {
  QuizConfigPayload,
  QuizConfigValues,
} from '~/types/forms/sections/config/quiz-config.form.ts';
import QuizQuestionConfig from '~/components/program/sections/config/quiz/QuizQuestionConfig.vue';

const props = defineProps<{
  index: number;
  groupId: string;
  showPlaceholderBefore: boolean;
  open: boolean;
  lang: Language;
  form: FormContext<QuizConfigValues, QuizConfigPayload>;
  config: Nullable<SectionQuiz>;
}>();
defineEmits<{
  'update:open': [boolean];
  'remove': [number];
  'changeType': [QuizQuestionType];
}>();

const questionTypes = Object.values(QuizQuestionType);

const question = computed(() => props.form.values.questions?.[props.index]);

const itemEl = ref<HTMLElement | null>(null);
const handleEl = ref<HTMLElement | null>(null);

const { isDragging } = useDraggable(itemEl, {
  groupId: props.groupId,
  item: () => question.value,
  source: () => ({ containerId: 'questions', index: props.index }),
  dragHandle: handleEl,
});
</script>

<template>
  <div
    ref="itemEl"
    :class="{ 'opacity-40': isDragging }"
  >
    <div
      v-if="showPlaceholderBefore"
      data-dnd-ignore="true"
      class="h-0.5 rounded-full bg-primary mb-2"
    />

    <UiCard class="py-0 gap-0">
      <UiCardHeader
        class="flex flex-row items-center gap-2 p-4"
        @click="$emit('update:open', !open)"
      >
        <span
          ref="handleEl"
          class="shrink-0 cursor-grab"
          @click.stop
        >
          <GripVertical class="size-3.5 text-muted-foreground" />
        </span>

        <div class="flex flex-col gap-0.5 flex-1 min-w-0">
          <p class="text-xs text-muted-foreground font-medium">
            {{
              $t("common.labels.question", index + 1, {
                named: { index: index + 1 },
              })
            }}
          </p>

          <p
            v-if="question?.prompt[lang]"
            class="truncate"
          >
            {{ question?.prompt[lang] }}
          </p>
        </div>

        <template v-if="open">
          <UiFormField
            v-slot="{ componentField }"
            :name="`questions[${index}].type`"
          >
            <UiFormItem
              class="shrink-0"
              @click.stop
            >
              <UiSelect
                :model-value="componentField.modelValue"
                @update:model-value="
                  (value) => $emit('changeType', value as QuizQuestionType)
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

          <UiTooltip>
            <UiTooltipTrigger as-child>
              <UiButton
                variant="outline"
                size="icon"
                class="shrink-0"
                @click.stop="$emit('update:open', false)"
              >
                <Check />
              </UiButton>
            </UiTooltipTrigger>
            <UiTooltipContent>
              <p>{{ $t("common.buttons.validate") }}</p>
            </UiTooltipContent>
          </UiTooltip>
          <UiTooltip>
            <UiTooltipTrigger as-child>
              <UiButton
                variant="softDestructive"
                size="icon"
                class="shrink-0"
                @click.stop="$emit('remove', index)"
              >
                <Trash />
              </UiButton>
            </UiTooltipTrigger>
            <UiTooltipContent>
              <p>{{ $t("common.buttons.delete.default") }}</p>
            </UiTooltipContent>
          </UiTooltip>
        </template>
        <UiBadge
          v-else
          variant="outline"
          class="shrink-0"
        >
          {{ $t(`common.quiz-question-type.${question?.type}`) }}
        </UiBadge>
      </UiCardHeader>

      <template v-if="open">
        <QuizQuestionConfig
          :index="index"
          :lang
          :form
          :asset="config?.questions[index]?.asset"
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
  </div>
</template>
