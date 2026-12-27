<script setup lang="ts">
import type { Nullable, SectionText } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type TextConfigPayload,
  textSchema,
} from '~/types/forms/sections/config/text-config.form.ts';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionText>;
}>();

const form = useForm({
  validationSchema: toTypedSchema(textSchema),
  initialValues: {
    body: props.config?.body ?? {},
  },
});

const store = useProgram();
const { lang } = storeToRefs(store);
const { status } = useAutosave(
  () => form.values,
  async values =>
    await store.updateSectionConfig(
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
          valid ? (form.values as TextConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <AutosaveError :status="status" />

  <UiFormField
    v-slot="{ componentField }"
    :name="`body.${lang}`"
  >
    <UiFormItem>
      <UiFormLabel>Contenu</UiFormLabel>
      <UiFormControl>
        <UiMarkdownEditor v-bind="componentField" />
      </UiFormControl>
    </UiFormItem>
  </UiFormField>
</template>
