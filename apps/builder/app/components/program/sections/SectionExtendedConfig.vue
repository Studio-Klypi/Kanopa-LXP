<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type SectionPayload,
  sectionSchema,
} from '~/types/forms/sections/section-config.form.ts';
import {
  type Content,
  type Nullable,
  type Section,
  SectionType,
  type Stage,
} from '@kanopa/types';
import CarouselExtendedConfig from '~/components/program/sections/aside/CarouselExtendedConfig.vue';
import TimelineExtendedConfig from '~/components/program/sections/aside/TimelineExtendedConfig.vue';
import LinkExtendedConfig from '~/components/program/sections/aside/LinkExtendedConfig.vue';
import UploadExtendedConfig from '~/components/program/sections/aside/UploadExtendedConfig.vue';
import QuizExtendedConfig from '~/components/program/sections/aside/QuizExtendedConfig.vue';
import FormExtendedConfig from '~/components/program/sections/aside/FormExtendedConfig.vue';

const types = useFlattenSections();

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;
const sectionId = inject<Ref<Nullable<string>>>('sectionId')!;
const type = computed(() => types.find(t => t.type === section.value.type)!);
const { lang } = storeToRefs(useProgram());

const store = useProgram();
const { loading } = storeToRefs(store);

async function handleDuplicate() {
  const created = await store.duplicateSection(
    stage.value.id,
    content.value.id,
    section.value.id,
  );
  if (created) sectionId.value = created.id;
}

const form = useForm({
  validationSchema: toTypedSchema(sectionSchema),
  initialValues: {
    title: section.value.title,
    displayTitle: section.value.displayTitle,
    required: section.value.required,
  },
  keepValuesOnUnmount: true,
});

const { status } = useAutosave(
  () => form.values,
  async values =>
    store.updateSection(
      stage.value.id,
      content.value.id,
      section.value.id,
      values,
    ),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) => (valid ? (form.values as SectionPayload) : valid)),
  },
);
</script>

<template>
  <div class="min-h-full flex flex-col gap-4">
    <header class="flex items-center gap-2 font-medium">
      <div
        class="aspect-square size-7 grid place-items-center [&>svg]:size-4 text-primary bg-primary/15 rounded-sm"
      >
        <component :is="type.icon" />
      </div>
      <span class="flex-1">
        {{ $t(`sections.${type.type}`) }}
      </span>

      <UiSpinner v-if="loading.save.section.includes(section.id)" />
    </header>

    <AutosaveError :status="status" />

    <div class="flex flex-col gap-4">
      <UiFormField
        v-slot="{ componentField }"
        :name="`title.${lang}`"
      >
        <UiFormItem>
          <UiFormLabel>{{ $t("fields.section-title.label") }}</UiFormLabel>
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.section-title.placeholder')"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
      <UiFormField
        v-slot="{ componentField }"
        name="displayTitle"
      >
        <UiFormItem class="space-y-0 flex items-center gap-2 justify-between">
          <UiFormLabel>{{ $t("fields.display-title") }}</UiFormLabel>
          <UiFormControl>
            <UiSwitch
              :model-value="componentField.modelValue"
              @update:model-value="componentField['onUpdate:modelValue']"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
    </div>

    <template
      v-if="
        [
          SectionType.TaskList,
          SectionType.Upload,
          SectionType.File,
          SectionType.Link,
          SectionType.Video,
          SectionType.Carousel,
          SectionType.Form,
          SectionType.Quiz,
        ].includes(section.type)
      "
    >
      <UiSeparator />

      <div class="flex flex-col gap-4">
        <UiFormField
          v-slot="{ componentField }"
          name="required"
        >
          <UiFormItem class="space-y-0 flex items-center gap-2 justify-between">
            <UiFormLabel>{{ $t("fields.section-required") }}</UiFormLabel>
            <UiFormControl>
              <UiSwitch
                :model-value="componentField.modelValue"
                @update:model-value="componentField['onUpdate:modelValue']"
              />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>
      </div>
    </template>

    <UiSeparator
      v-if="
        [
          SectionType.Carousel,
          SectionType.Timeline,
          SectionType.Link,
          SectionType.Upload,
          SectionType.Quiz,
          SectionType.Form,
        ].includes(section.type)
      "
    />

    <!-- todo: extended section config — @loicmaes -->
    <CarouselExtendedConfig v-if="section.type === SectionType.Carousel" />
    <TimelineExtendedConfig v-else-if="section.type === SectionType.Timeline" />
    <LinkExtendedConfig v-else-if="section.type === SectionType.Link" />
    <UploadExtendedConfig v-else-if="section.type === SectionType.Upload" />
    <QuizExtendedConfig v-else-if="section.type === SectionType.Quiz" />
    <FormExtendedConfig v-else-if="section.type === SectionType.Form" />

    <footer
      class="pt-4 border-t flex flex-col gap-2 @xl/page:flex-row @xl/page:items-center mt-auto @xl/page:*:flex-1"
    >
      <UiButton
        variant="outline"
        size="sm"
        :disabled="loading.duplicate.section.includes(section.id)"
        @click="handleDuplicate"
      >
        {{ $t("common.buttons.duplicate.default") }}
        <UiSpinner v-if="loading.duplicate.section.includes(section.id)" />
      </UiButton>
      <UiConfirmDialog
        trigger
        @on-confirm="
          () => store.deleteSection(stage.id, content.id, section.id)
        "
      >
        <UiButton
          variant="softDestructive"
          size="sm"
          :disabled="loading.delete.section.includes(section.id)"
        >
          {{ $t("common.buttons.delete.default") }}
          <UiSpinner v-if="loading.delete.section.includes(section.id)" />
        </UiButton>

        <template #title>
          {{ $t("program.section.delete.title") }}
        </template>
        <template #description>
          {{ $t("program.section.delete.description") }}
        </template>
        <template #action>
          {{ $t("common.buttons.delete.section") }}
        </template>
      </UiConfirmDialog>
    </footer>
  </div>
</template>
