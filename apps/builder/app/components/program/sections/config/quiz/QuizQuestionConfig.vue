<script setup lang="ts">
import { Check, Trash } from '@lucide/vue';
import type { Language } from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import type {
  QuizConfigPayload,
  QuizConfigValues,
} from '~/types/forms/sections/config/quiz-config.form.ts';
import QuizQuestionOptions from '~/components/program/sections/config/quiz/types/QuizQuestionOptions.vue';

defineProps<{
  index: number;
  lang: Language;
  form: FormContext<QuizConfigValues, QuizConfigPayload>;
}>();
defineEmits<{
  validate: [];
  remove: [number];
}>();
</script>

<template>
  <UiCardContent class="flex flex-col gap-3 p-4 pt-0">
    <div class="flex items-center gap-2">
      <UiFormField
        v-slot="{ componentField }"
        :name="`questions[${index}].prompt.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.quiz.prompt', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            variant="outline"
            size="icon"
            @click="() => $emit('validate')"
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
            @click="() => $emit('remove', index)"
          >
            <Trash />
          </UiButton>
        </UiTooltipTrigger>
        <UiTooltipContent>
          <p>{{ $t("common.buttons.delete.default") }}</p>
        </UiTooltipContent>
      </UiTooltip>
    </div>

    <QuizQuestionOptions
      :index="index"
      :lang="lang"
      :form="form"
    />
  </UiCardContent>
</template>
