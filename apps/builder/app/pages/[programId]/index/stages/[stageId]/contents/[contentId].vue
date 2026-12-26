<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type UpdateContentPayload,
  updateContentSchema,
} from '~/types/forms/contents/update-content.form.ts';
import AddSectionDialog from '~/components/program/dialogs/AddSectionDialog.vue';
import SectionCard from '~/components/program/sections/SectionCard.vue';
import type { Nullable, Section } from '@kanopa/types';
import { useDropContainer, type DragDropResult } from '@kanopa/dnd';

const store = useProgram();
const { lang } = storeToRefs(store);

const stage = useActiveStage();
const content = useActiveContent();
const sectionId = inject<Ref<Nullable<string>>>('sectionId')!;

const sectionsGroupId = `program-${useActiveProgram().value.id}-sections`;
const sectionsEl = ref<HTMLElement | null>(null);
const { insertionIndex: sectionInsertionIndex } = useDropContainer<Section>(
  sectionsEl,
  {
    groupId: sectionsGroupId,
    containerId: content.value.id,
    axis: 'vertical',
    onDrop: (result: DragDropResult<Section>) => {
      if (!result.to) return;
      const sameContainer = result.from.containerId === result.to.containerId;
      const toIndex
        = sameContainer && result.from.index < result.to.index
          ? result.to.index - 1
          : result.to.index;
      store.moveSection(
        stage.value.id,
        result.from.containerId,
        result.item.id,
        result.to.containerId,
        toIndex,
      );
    },
  },
);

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
    <header class="shrink-0 flex flex-col gap-2">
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
              :placeholder="`${$t('fields.title')} (${lang})`"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
    </header>

    <main class="flex-1 flex flex-col gap-4">
      <div
        ref="sectionsEl"
        class="flex flex-col gap-4"
      >
        <SectionCard
          v-for="(section, index) in content.sections"
          :key="section.id"
          :stage-id="stage.id"
          :content-id="content.id"
          :section
          :index
          :group-id="sectionsGroupId"
          :show-placeholder-before="sectionInsertionIndex === index"
          :open="sectionId === section.id"
          @update:open="(val) => (sectionId = val ? section.id : null)"
        />
        <div
          v-if="sectionInsertionIndex === content.sections.length"
          data-dnd-ignore="true"
          class="h-0.5 rounded-full bg-primary"
        />
      </div>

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
