<script setup lang="ts">
import { GripVertical, Plus, Trash } from '@lucide/vue';
import { FormFieldType, type Language, TranslationUtils } from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import type {
  FormConfigPayload,
  FormConfigValues,
} from '~/types/forms/sections/config/form-config.form.ts';
import FormFieldConfig from '~/components/program/sections/config/form/FormFieldConfig.vue';

const props = defineProps<{
  index: number;
  lang: Language;
  form: FormContext<FormConfigValues, FormConfigPayload>;
}>();
defineEmits<{
  remove: [number];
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
  };
  updateFields(next);
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-2">
      <UiFormField
        v-slot="{ componentField }"
        :name="`pages[${index}].title.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.form.page-title', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            variant="softDestructive"
            size="icon"
            @click="() => $emit('remove', index)"
          >
            <Trash />
          </UiButton>
        </UiTooltipTrigger>
        <UiTooltipContent>
          <p>{{ $t("common.buttons.delete.default") }}</p>
        </UiTooltipContent>
      </UiTooltip>
    </div>

    <UiFormField
      v-slot="{ componentField }"
      :name="`pages[${index}].description.${lang}`"
    >
      <UiFormItem>
        <UiFormControl>
          <UiTextarea
            v-bind="componentField"
            :placeholder="$t('fields.form.page-description', { lang })"
            class="min-h-24 resize-none"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiSeparator />

    <div class="flex flex-col gap-3">
      <UiCard
        v-for="(field, fieldIndex) in fields"
        :key="field.lineageId ?? `tmp_field_${fieldIndex}`"
        class="py-0 gap-0"
      >
        <UiCardHeader
          class="p-4! flex flex-row items-center"
          :class="{ 'bg-muted/50 border-b': selectedFieldIndex === fieldIndex }"
          @click="
            () =>
              (selectedFieldIndex
                = selectedFieldIndex === fieldIndex ? -1 : fieldIndex)
          "
        >
          <GripVertical class="size-3.5 text-muted-foreground" />

          <p class="text-sm text-muted-foreground font-medium">
            {{
              $t("common.labels.field", fieldIndex + 1, {
                named: { index: fieldIndex + 1 },
              })
            }}
          </p>

          <p
            v-if="field.label?.[lang]"
            class="truncate"
          >
            {{ field.label[lang] }}
          </p>

          <UiFormField
            v-slot="{ componentField }"
            :name="`pages[${index}].fields[${fieldIndex}].type`"
          >
            <UiFormItem class="ml-auto">
              <UiSelect
                :model-value="componentField.modelValue"
                @update:model-value="
                  (value) => changeFieldType(fieldIndex, value as FormFieldType)
                "
              >
                <UiFormControl>
                  <UiSelectTrigger>
                    <UiSelectValue />
                  </UiSelectTrigger>
                </UiFormControl>
                <UiSelectContent align="end">
                  <UiSelectItem
                    v-for="type in fieldTypes"
                    :key="type"
                    :value="type"
                  >
                    {{ $t(`common.form-field-type.${type}`) }}
                  </UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </UiFormItem>
          </UiFormField>
        </UiCardHeader>

        <template v-if="selectedFieldIndex === fieldIndex">
          <FormFieldConfig
            :page-index="index"
            :field-index="fieldIndex"
            :lang="lang"
            :form="form"
            @validate="() => (selectedFieldIndex = -1)"
            @remove="removeField"
          />

          <UiCardFooter class="px-4 pb-4 justify-end">
            <UiFormField
              v-slot="{ componentField }"
              :name="`pages[${index}].fields[${fieldIndex}].required`"
            >
              <UiFormItem class="space-y-0 flex items-center gap-2">
                <UiFormLabel>{{ $t("fields.form.required") }}</UiFormLabel>
                <UiFormControl>
                  <UiSwitch
                    :model-value="componentField.modelValue"
                    @update:model-value="componentField['onUpdate:modelValue']"
                  />
                </UiFormControl>
              </UiFormItem>
            </UiFormField>
          </UiCardFooter>
        </template>
      </UiCard>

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
