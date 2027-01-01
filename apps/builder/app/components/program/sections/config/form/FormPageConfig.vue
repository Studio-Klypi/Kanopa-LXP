<script setup lang="ts">
import { Plus } from '@lucide/vue';
import { FormFieldType, type Language, TranslationUtils } from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import { type DragDropResult, useDropContainer } from '@kanopa/dnd';
import type {
  FormConfigPayload,
  FormConfigValues,
} from '~/types/forms/sections/config/form-config.form.ts';
import FormFieldItem from '~/components/program/sections/config/form/FormFieldItem.vue';

type Field = NonNullable<FormConfigValues['pages']>[number]['fields'][number];

const props = defineProps<{
  index: number;
  lang: Language;
  form: FormContext<FormConfigValues, FormConfigPayload>;
}>();

const fieldTypes = Object.values(FormFieldType);
const CHOICE_TYPES = [
  FormFieldType.SingleChoice,
  FormFieldType.MultipleChoice,
  FormFieldType.Dropdown,
];

const selectedFieldIndex = ref<number>(-1);

const page = computed(() => props.form.values.pages?.[props.index]);
const fields = computed(() => page.value?.fields ?? []);

function updateFields(next: typeof fields.value) {
  const pages = [...(props.form.values.pages ?? [])];
  const current = pages[props.index];
  if (!current) return;

  pages[props.index] = { ...current, fields: next };
  props.form.setFieldValue('pages', pages);
}

function addField(type: FormFieldType) {
  const next = [
    ...fields.value,
    {
      type,
      label: TranslationUtils.buildTranslation(),
      help: null,
      required: true,
      scaleMin: type === FormFieldType.Scale ? 1 : null,
      scaleMax: type === FormFieldType.Scale ? 5 : null,
      scaleMinLabel: null,
      scaleMaxLabel: null,
      scaleTemplate: null,
      numberMin: type === FormFieldType.Number ? 0 : null,
      numberMax: type === FormFieldType.Number ? 100 : null,
      options: [],
    },
  ];
  updateFields(next);
  selectedFieldIndex.value = next.length - 1;
}

function removeField(fieldIndex: number) {
  const next = [...fields.value];
  next.splice(fieldIndex, 1);
  if (selectedFieldIndex.value === fieldIndex) selectedFieldIndex.value = -1;
  updateFields(next);
}

function changeFieldType(fieldIndex: number, type: FormFieldType) {
  const current = fields.value[fieldIndex];
  if (!current) return;

  const keepOptions
    = CHOICE_TYPES.includes(type) && CHOICE_TYPES.includes(current.type);
  const wasScale = current.type === FormFieldType.Scale;
  const wasNumber = current.type === FormFieldType.Number;

  const next = [...fields.value];
  next[fieldIndex] = {
    ...current,
    type,
    options: keepOptions ? current.options : [],
    scaleMin:
      type === FormFieldType.Scale ? (wasScale ? current.scaleMin : 1) : null,
    scaleMax:
      type === FormFieldType.Scale ? (wasScale ? current.scaleMax : 5) : null,
    scaleMinLabel: type === FormFieldType.Scale ? current.scaleMinLabel : null,
    scaleMaxLabel: type === FormFieldType.Scale ? current.scaleMaxLabel : null,
    scaleTemplate: type === FormFieldType.Scale ? current.scaleTemplate : null,
    numberMin:
      type === FormFieldType.Number ? (wasNumber ? current.numberMin : 0) : null,
    numberMax:
      type === FormFieldType.Number ? (wasNumber ? current.numberMax : 100) : null,
  };
  updateFields(next);
}

const fieldsGroupId = `form-page-${props.index}-fields`;
const fieldsEl = ref<HTMLElement | null>(null);
const { insertionIndex: fieldInsertionIndex } = useDropContainer<Field>(
  fieldsEl,
  {
    groupId: fieldsGroupId,
    containerId: 'fields',
    axis: 'vertical',
    onDrop: (result: DragDropResult<Field>) => {
      if (!result.to) return;
      const toIndex
        = result.from.index < result.to.index
          ? result.to.index - 1
          : result.to.index;

      const next = [...fields.value];
      const selected
        = selectedFieldIndex.value >= 0 ? next[selectedFieldIndex.value] : null;

      const [moved] = next.splice(result.from.index, 1);
      if (!moved) return;
      next.splice(toIndex, 0, moved);

      updateFields(next);
      if (selected) selectedFieldIndex.value = next.indexOf(selected);
    },
  },
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <UiFormField
      v-slot="{ componentField }"
      :name="`pages[${index}].title.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.form.page-title', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiInput v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      :name="`pages[${index}].description.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.form.page-description', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiTextarea
            v-bind="componentField"
            class="min-h-24 resize-none"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiSeparator />

    <div class="flex flex-col gap-3">
      <div
        ref="fieldsEl"
        class="flex flex-col gap-3"
      >
        <FormFieldItem
          v-for="(field, fieldIndex) in fields"
          :key="field.lineageId ?? `tmp_field_${fieldIndex}`"
          :page-index="index"
          :field-index="fieldIndex"
          :group-id="fieldsGroupId"
          :show-placeholder-before="fieldInsertionIndex === fieldIndex"
          :open="selectedFieldIndex === fieldIndex"
          :lang="lang"
          :form="form"
          @update:open="
            (value) => (selectedFieldIndex = value ? fieldIndex : -1)
          "
          @remove="removeField"
          @change-type="(type) => changeFieldType(fieldIndex, type)"
        />
        <div
          v-if="fieldInsertionIndex === fields.length"
          data-dnd-ignore="true"
          class="h-0.5 rounded-full bg-primary"
        />
      </div>

      <UiDropdownMenu>
        <UiDropdownMenuTrigger as-child>
          <UiButton
            variant="dashed"
            size="sm"
            class="self-start"
          >
            <Plus />
            {{ $t("common.buttons.add.field") }}
          </UiButton>
        </UiDropdownMenuTrigger>
        <UiDropdownMenuContent align="start">
          <UiDropdownMenuItem
            v-for="type in fieldTypes"
            :key="type"
            @click="() => addField(type)"
          >
            {{ $t(`common.form-field-type.${type}`) }}
          </UiDropdownMenuItem>
        </UiDropdownMenuContent>
      </UiDropdownMenu>
    </div>
  </div>
</template>
