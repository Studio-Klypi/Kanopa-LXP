<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type UpdateStagePayload,
  updateStageSchema,
} from '~/types/forms/stages/update-stage.form.ts';

const stage = useActiveStage();
const { lang } = storeToRefs(useProgram());

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(updateStageSchema),
  initialValues: {
    title: stage.value.title,
  },
});

useAutosave(
  () => form.values,
  async values => store.updateStage(stage.value.id, values),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) =>
          valid ? (form.values as UpdateStagePayload) : false,
        ),
  },
);
</script>

<template>
  <UiPage
    name="program.stage"
    class="gap-4"
  >
    <UiFormField
      v-slot="{ componentField }"
      :name="`title.${lang}`"
    >
      <UiFormItem>
        <UiFormControl>
          <UiInput
            v-bind="componentField"
            class="text-3xl! font-semibold! h-auto! px-0! border-none! bg-none! shadow-none! outline-none!"
            :placeholder="`${$t('fields.title')} (${lang})`"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiCard />
  </UiPage>
</template>
