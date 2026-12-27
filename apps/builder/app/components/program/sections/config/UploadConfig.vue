<script setup lang="ts">
import { Upload } from '@lucide/vue';
import { BytesUtils, type Nullable, type SectionUpload } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type UploadConfigPayload,
  uploadConfigSchema,
} from '~/types/forms/sections/config/upload-config.form.ts';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionUpload>;
}>();

const store = useProgram();
const { lang } = storeToRefs(store);

const form = useForm({
  validationSchema: toTypedSchema(uploadConfigSchema),
  initialValues: {
    instructions: props.config?.instructions,
  },
  keepValuesOnUnmount: true,
});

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
          valid ? (form.values as UploadConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <AutosaveError :status="status" />

    <UiFormField
      v-slot="{ componentField }"
      :name="`instructions.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.instructions") }}</UiFormLabel>
        <UiFormControl>
          <UiMarkdownEditor v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiSeparator />

    <UiDropZone disabled>
      <template #default="{ disabled }">
        <section
          class="border border-dashed p-6 rounded-lg"
          :class="{ 'text-muted-foreground': disabled }"
        >
          <UiEmpty>
            <UiEmptyHeader>
              <UiEmptyMedia variant="icon">
                <Upload />
              </UiEmptyMedia>
              <UiEmptyTitle>
                {{
                  $t(
                    "program.content.sections.upload.preview.title",
                    config?.maxFiles ?? 1,
                  )
                }}
              </UiEmptyTitle>
              <UiEmptyDescription>
                {{
                  $t("program.content.sections.upload.preview.description[0]", {
                    types: $t(
                      "program.content.sections.upload.preview.description[1]",
                      !config?.acceptedTypes?.length
                        ? 0
                        : config?.acceptedTypes?.length === 1
                          ? 1
                          : 2,
                      {
                        named: {
                          type: $t(
                            `common.file-categories.${config?.acceptedTypes?.[0] ?? "undefined"}`,
                            config?.maxFiles ?? 1,
                          ),
                          types: config?.acceptedTypes
                            ?.slice(0, (config?.acceptedTypes?.length ?? 0) - 1)
                            .map((t) =>
                              $t(
                                `common.file-categories.${t}`,
                                config?.maxFiles ?? 1,
                              ),
                            )
                            .join(", "),
                          lastType: $t(
                            `common.file-categories.${
                              config?.acceptedTypes?.[
                                (config?.acceptedTypes?.length ?? 0) - 1
                              ] ?? "undefined"
                            }`,
                            config?.maxFiles ?? 1,
                          ),
                        },
                      },
                    ),
                    files: $t(
                      "program.content.sections.upload.preview.description[2]",
                      config?.maxFiles ?? 1,
                      { named: { count: config?.maxFiles ?? 1 } },
                    ),
                    size: $t(
                      "program.content.sections.upload.preview.description[3]",
                      {
                        size: BytesUtils.format(
                          (config?.maxSizeMb ?? 10) * 1_024 * 1_024,
                        ),
                      },
                    ),
                  })
                }}
              </UiEmptyDescription>
            </UiEmptyHeader>
          </UiEmpty>
        </section>
      </template>
    </UiDropZone>
  </div>
</template>
