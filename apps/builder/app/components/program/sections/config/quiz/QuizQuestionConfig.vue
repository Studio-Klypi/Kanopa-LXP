<script setup lang="ts">
import { ImagePlus } from '@lucide/vue';
import type { Asset, Language, Nullable } from '@kanopa/types';
import { AssetPurpose } from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import type {
  QuizConfigPayload,
  QuizConfigValues,
} from '~/types/forms/sections/config/quiz-config.form.ts';
import QuizQuestionOptions from '~/components/program/sections/config/quiz/types/QuizQuestionOptions.vue';
import AssetField from '@kanopa/design/app/components/storage/AssetField.vue';

const props = defineProps<{
  index: number;
  lang: Language;
  form: FormContext<QuizConfigValues, QuizConfigPayload>;
  asset?: Nullable<Asset>;
}>();

// optional illustration: keep the dropzone out of the way until the author
// asks for it, unless an image is already there
const showImage = ref(!!props.asset);
</script>

<template>
  <UiCardContent class="flex flex-col gap-3 p-4 pt-0">
    <UiFormField
      v-slot="{ componentField }"
      :name="`questions[${index}].prompt.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.quiz.prompt', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiInput v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiButton
      v-if="!showImage"
      variant="outline"
      size="sm"
      class="self-start"
      @click="showImage = true"
    >
      <ImagePlus />
      {{ $t("common.buttons.add.image") }}
    </UiButton>

    <template v-else>
      <UiFormField
        v-slot="{ value, handleChange }"
        :name="`questions[${index}].assetId`"
      >
        <UiFormItem>
          <UiFormControl>
            <AssetField
              :model-value="value ?? null"
              :asset="asset"
              :purpose="AssetPurpose.SectionImage"
              @update:model-value="handleChange"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-slot="{ componentField }"
        :name="`questions[${index}].imageAlt.${lang}`"
      >
        <UiFormItem>
          <UiFormLabel>{{ $t('fields.image.alt', { lang }) }}</UiFormLabel>
          <UiFormControl>
            <UiInput v-bind="componentField" />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
    </template>

    <QuizQuestionOptions
      :index="index"
      :lang="lang"
      :form="form"
    />
  </UiCardContent>
</template>
