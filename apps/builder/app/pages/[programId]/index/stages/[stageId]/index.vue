<script setup lang="ts">
import { AssetPurpose } from '@kanopa/types';
import AssetField from '@kanopa/design/app/components/storage/AssetField.vue';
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
    description: stage.value.description,
  },
});

function onCoverChange(assetId: string | null) {
  store.updateStageCover(stage.value.id, assetId);
}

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
    <AssetField
      :model-value="stage.cover?.id ?? null"
      :asset="stage.cover"
      :purpose="AssetPurpose.StageCover"
      @update:model-value="onCoverChange"
    />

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

    <UiFormField
      v-slot="{ componentField }"
      :name="`description.${lang}`"
    >
      <UiFormItem>
        <UiFormControl>
          <UiMarkdownEditor
            v-bind="componentField"
            :placeholder="$t('fields.stage.description', { lang })"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>
  </UiPage>
</template>
