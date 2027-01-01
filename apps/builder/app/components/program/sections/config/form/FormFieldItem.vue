<script setup lang="ts">
import { Check, GripVertical, Trash } from '@lucide/vue';
import { FormFieldType, type Language } from '@kanopa/types';
import type { FormContext } from 'vee-validate';
import { useDraggable } from '@kanopa/dnd';
import type {
  FormConfigPayload,
  FormConfigValues,
} from '~/types/forms/sections/config/form-config.form.ts';
import FormFieldConfig from '~/components/program/sections/config/form/FormFieldConfig.vue';

const props = defineProps<{
  pageIndex: number;
  fieldIndex: number;
  groupId: string;
  showPlaceholderBefore: boolean;
  open: boolean;
  lang: Language;
  form: FormContext<FormConfigValues, FormConfigPayload>;
}>();
defineEmits<{
  'update:open': [boolean];
  'remove': [number];
  'changeType': [FormFieldType];
}>();

const fieldTypes = Object.values(FormFieldType);

const field = computed(
  () => props.form.values.pages?.[props.pageIndex]?.fields?.[props.fieldIndex],
);

const itemEl = ref<HTMLElement | null>(null);
const handleEl = ref<HTMLElement | null>(null);

const { isDragging } = useDraggable(itemEl, {
  groupId: props.groupId,
  item: () => field.value,
  source: () => ({ containerId: 'fields', index: props.fieldIndex }),
  dragHandle: handleEl,
});
</script>

<template>
  <div
    ref="itemEl"
    :class="{ 'opacity-40': isDragging }"
  >
    <div
      v-if="showPlaceholderBefore"
      data-dnd-ignore="true"
      class="h-0.5 rounded-full bg-primary mb-2"
    />

    <UiCard class="py-0 gap-0">
      <UiCardHeader
        class="p-4! flex flex-row items-center gap-2"
        :class="{ 'bg-muted/50 border-b': open }"
        @click="$emit('update:open', !open)"
      >
        <span
          ref="handleEl"
          class="shrink-0 cursor-grab"
          @click.stop
        >
          <GripVertical class="size-3.5 text-muted-foreground" />
        </span>

        <div class="flex flex-col gap-0.5 flex-1 min-w-0">
          <p class="text-xs text-muted-foreground font-medium">
            {{
              $t("common.labels.field", fieldIndex + 1, {
                named: { index: fieldIndex + 1 },
              })
            }}
          </p>

          <p
            v-if="field?.label?.[lang]"
            class="truncate"
          >
            {{ field?.label[lang] }}
          </p>
        </div>

        <template v-if="open">
          <UiFormField
            v-slot="{ componentField }"
            :name="`pages[${pageIndex}].fields[${fieldIndex}].type`"
          >
            <UiFormItem
              class="shrink-0"
              @click.stop
            >
              <UiSelect
                :model-value="componentField.modelValue"
                @update:model-value="
                  (value) => $emit('changeType', value as FormFieldType)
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

          <UiTooltip>
            <UiTooltipTrigger as-child>
              <UiButton
                variant="outline"
                size="icon"
                class="shrink-0"
                @click.stop="$emit('update:open', false)"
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
                class="shrink-0"
                @click.stop="$emit('remove', fieldIndex)"
              >
                <Trash />
              </UiButton>
            </UiTooltipTrigger>
            <UiTooltipContent>
              <p>{{ $t("common.buttons.delete.default") }}</p>
            </UiTooltipContent>
          </UiTooltip>
        </template>
        <UiBadge
          v-else
          variant="outline"
          class="shrink-0"
        >
          {{ $t(`common.form-field-type.${field?.type}`) }}
        </UiBadge>
      </UiCardHeader>

      <template v-if="open">
        <FormFieldConfig
          :page-index="pageIndex"
          :field-index="fieldIndex"
          :lang="lang"
          :form="form"
        />

        <UiCardFooter class="px-4 pb-4 justify-end">
          <UiFormField
            v-slot="{ componentField }"
            :name="`pages[${pageIndex}].fields[${fieldIndex}].required`"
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
  </div>
</template>
