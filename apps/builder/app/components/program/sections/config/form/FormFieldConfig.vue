<script setup lang="ts">
import { Check, Trash } from '@lucide/vue';
import { type Language, FormFieldType } from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import type {
  FormConfigPayload,
  FormConfigValues,
} from '~/types/forms/sections/config/form-config.form.ts';
import FormFieldOptions from '~/components/program/sections/config/form/types/FormFieldOptions.vue';
import FormFieldScale from '~/components/program/sections/config/form/types/FormFieldScale.vue';

const props = defineProps<{
  pageIndex: number;
  fieldIndex: number;
  lang: Language;
  form: FormContext<FormConfigValues, FormConfigPayload>;
}>();
defineEmits<{
  validate: [];
  remove: [number];
}>();

const CHOICE_TYPES = [
  FormFieldType.SingleChoice,
  FormFieldType.MultipleChoice,
  FormFieldType.Dropdown,
];

const field = computed(
  () => props.form.values.pages?.[props.pageIndex]?.fields?.[props.fieldIndex],
);
const isChoice = computed(
  () => !!field.value && CHOICE_TYPES.includes(field.value.type),
);
const isScale = computed(() => field.value?.type === FormFieldType.Scale);
</script>

<template>
  <UiCardContent class="flex flex-col gap-3 p-4">
    <div class="flex items-center gap-2">
      <UiFormField
        v-slot="{ componentField }"
        :name="`pages[${pageIndex}].fields[${fieldIndex}].label.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.form.label', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            variant="outline"
            size="icon"
            @click="() => $emit('validate')"
          >
            <Check />
          </UiButton>
        </UiTooltipTrigger>
        <UiTooltipContent>
          <p>{{ $t("common.buttons.validate") }}</p>
        </UiTooltipContent>
      </UiTooltip>
      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            variant="softDestructive"
            size="icon"
            @click="() => $emit('remove', fieldIndex)"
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
      :name="`pages[${pageIndex}].fields[${fieldIndex}].help.${lang}`"
    >
      <UiFormItem>
        <UiFormControl>
          <UiInput
            v-bind="componentField"
            :placeholder="$t('fields.form.help', { lang })"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <FormFieldOptions
      v-if="isChoice"
      :page-index="pageIndex"
      :field-index="fieldIndex"
      :lang="lang"
      :form="form"
    />
    <FormFieldScale
      v-else-if="isScale"
      :page-index="pageIndex"
      :field-index="fieldIndex"
      :lang="lang"
    />
  </UiCardContent>
</template>
