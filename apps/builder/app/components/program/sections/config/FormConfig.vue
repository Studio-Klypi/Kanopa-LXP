<script setup lang="ts">
import { Plus, X } from '@lucide/vue';
import type { Nullable, SectionForm } from '@kanopa/types';
import FormPageConfig from '~/components/program/sections/config/form/FormPageConfig.vue';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type FormConfigPayload,
  formConfigForm,
} from '~/types/forms/sections/config/form-config.form.ts';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionForm>;
}>();

const selectedPageIndex = ref<number>(0);

const store = useProgram();
const { lang } = storeToRefs(store);

const form = useForm({
  validationSchema: toTypedSchema(formConfigForm),
  initialValues: {
    intro: props.config?.intro ?? null,
    pages:
      props.config?.pages.map(p => ({
        lineageId: p.lineageId,
        title: p.title,
        description: p.description,
        fields: p.fields.map(f => ({
          lineageId: f.lineageId,
          type: f.type,
          label: f.label,
          help: f.help,
          required: f.required,
          scaleMin: f.scaleMin,
          scaleMax: f.scaleMax,
          scaleMinLabel: f.scaleMinLabel,
          scaleMaxLabel: f.scaleMaxLabel,
          options: f.options.map(o => ({
            lineageId: o.lineageId,
            label: o.label,
          })),
        })),
      })) ?? [],
  },
  keepValuesOnUnmount: true,
});

function addPage() {
  const pages = [
    ...(form.values.pages ?? []),
    { title: null, description: null, fields: [] },
  ];
  form.setFieldValue('pages', pages);
  selectedPageIndex.value = pages.length - 1;
}
function removePage(index: number) {
  const pages = [...(form.values.pages ?? [])];
  pages.splice(index, 1);
  form.setFieldValue('pages', pages);
  if (selectedPageIndex.value >= pages.length)
    selectedPageIndex.value = pages.length - 1;
}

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
          valid ? (form.values as FormConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <AutosaveError :status="status" />

    <UiFormField
      v-slot="{ componentField }"
      :name="`intro.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.form.intro', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiTextarea
            v-bind="componentField"
            class="h-20 resize-none"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <div class="flex items-center gap-2 flex-wrap">
      <div
        v-for="(page, index) in form.values.pages"
        :key="page.lineageId ?? `tmp_page_${index}`"
        class="flex items-center"
      >
        <UiButton
          :variant="selectedPageIndex === index ? 'default' : 'outline'"
          size="sm"
          class="rounded-full"
          :class="{ 'rounded-r-none': selectedPageIndex === index }"
          @click="selectedPageIndex = index"
        >
          {{
            $t("common.labels.page", index + 1, {
              named: { index: index + 1 },
            })
          }}
        </UiButton>

        <UiButton
          v-if="selectedPageIndex === index"
          variant="default"
          size="icon-sm"
          class="rounded-full rounded-l-none -ml-px"
          @click="removePage(index)"
        >
          <X class="size-3.5" />
        </UiButton>
      </div>

      <UiButton
        variant="dashed"
        size="sm"
        class="rounded-full"
        @click="addPage"
      >
        <Plus />
        {{ $t("common.buttons.add.page") }}
      </UiButton>
    </div>

    <FormPageConfig
      v-if="form.values.pages?.[selectedPageIndex]"
      :key="selectedPageIndex"
      :index="selectedPageIndex"
      :lang
      :form
    />
  </div>
</template>
