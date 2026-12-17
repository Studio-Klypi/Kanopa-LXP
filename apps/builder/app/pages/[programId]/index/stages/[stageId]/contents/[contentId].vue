<script setup lang="ts">
import { useForm } from 'vee-validate';
import { Settings } from '@lucide/vue';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type UpdateContentPayload,
  updateContentSchema,
} from '~/types/forms/contents/update-content.form.ts';
import AddSectionDialog from '~/components/program/dialogs/AddSectionDialog.vue';
import SectionCard from '~/components/program/sections/SectionCard.vue';

const store = useProgram();
const { lang } = storeToRefs(store);

const stage = useActiveStage();
const content = useActiveContent();

const form = useForm({
  validationSchema: toTypedSchema(updateContentSchema),
  initialValues: {
    title: content.value.title,
  },
});

useAutosave(
  () => form.values,
  values => store.updateContent(stage.value.id, content.value.id, values),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) =>
          valid ? (form.values as UpdateContentPayload) : false,
        ),
  },
);
</script>

<template>
  <UiPage
    name="content.details"
    class="gap-6"
  >
    <header class="flex flex-col gap-2">
      <p class="text-sm text-muted-foreground">
        {{ stage.title[lang] }} &gt; {{ content.title[lang] }}
      </p>

      <UiFormField
        v-slot="{ componentField }"
        :name="`title.${lang}`"
      >
        <UiFormItem class="flex items-center justify-between">
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              class="text-3xl! font-semibold! h-auto! px-0! border-none! bg-none! shadow-none! outline-none!"
            />
          </UiFormControl>

          <UiButton
            variant="outline"
            size="icon-sm"
          >
            <Settings />
          </UiButton>
        </UiFormItem>
      </UiFormField>
    </header>

    <main class="flex flex-col gap-4">
      <SectionCard
        v-for="section in content.sections"
        :key="section.id"
        :stage-id="stage.id"
        :content-id="content.id"
        :section
      />

      <AddSectionDialog
        :stage-id="stage.id"
        :content-id="content.id"
      />

      <div
        class="h-0 shrink-0"
        aria-hidden="true"
      />
    </main>
  </UiPage>
</template>
