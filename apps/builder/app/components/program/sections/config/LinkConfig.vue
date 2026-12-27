<script setup lang="ts">
import type { Nullable, SectionLink } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type LinkConfigPayload,
  linkConfigSchema,
} from '~/types/forms/sections/config/link-config.form.ts';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionLink>;
}>();

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(linkConfigSchema),
  initialValues: {
    url: props.config?.url ?? undefined,
  },
  keepValuesOnUnmount: true,
});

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
          valid ? (form.values as LinkConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <div class="flex flex-col @xl/page:flex-row @xl/page:items-end gap-4">
      <UiFormField
        v-slot="{ componentField }"
        name="url"
      >
        <UiFormItem class="flex-1">
          <UiFormLabel>{{ $t("fields.url") }}</UiFormLabel>
          <UiFormControl>
            <UiInput
              type="url"
              v-bind="componentField"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiButton variant="outline">
        {{ $t("common.buttons.refresh") }}
      </UiButton>
    </div>
  </div>
</template>
