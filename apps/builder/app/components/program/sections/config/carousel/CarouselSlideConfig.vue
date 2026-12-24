<script setup lang="ts">
import { Check, Trash } from '@lucide/vue';
import type { Asset, Language, Nullable } from '@kanopa/types';
import { AssetPurpose } from '@kanopa/types';
import { useFieldValue } from 'vee-validate';
import AssetField from '@kanopa/design/app/components/storage/AssetField.vue';

const props = defineProps<{
  index: number;
  lang: Language;
  asset?: Nullable<Asset>;
}>();

defineEmits<{
  validate: [];
  remove: [number];
}>();

const isDecorative = useFieldValue<boolean>(`slides[${props.index}].decorative`);
</script>

<template>
  <div class="flex flex-col gap-3">
    <UiFormField
      v-slot="{ value, handleChange }"
      :name="`slides[${index}].assetId`"
    >
      <UiFormItem>
        <UiFormControl>
          <AssetField
            :model-value="value"
            :asset="asset"
            :purpose="AssetPurpose.SectionImage"
            @update:model-value="handleChange"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      :name="`slides[${index}].decorative`"
    >
      <UiFormItem class="flex items-center gap-2 space-y-0">
        <UiFormControl>
          <UiSwitch
            :model-value="componentField.modelValue"
            @update:model-value="componentField['onUpdate:modelValue']"
          />
        </UiFormControl>
        <UiFormLabel>{{ $t('fields.image.decorative') }}</UiFormLabel>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-if="!isDecorative"
      v-slot="{ componentField }"
      :name="`slides[${index}].alt.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t('fields.image.alt', { lang }) }}</UiFormLabel>
        <UiFormControl>
          <UiInput v-bind="componentField" />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>

    <div class="flex items-end gap-2">
      <UiFormField
        v-slot="{ componentField }"
        :name="`slides[${index}].title.${lang}`"
      >
        <UiFormItem class="flex-1">
          <UiFormLabel>{{ $t("fields.title") }}</UiFormLabel>
          <UiFormControl>
            <UiInput v-bind="componentField" />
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
      :name="`slides[${index}].body.${lang}`"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.description") }}</UiFormLabel>
        <UiFormControl>
          <UiMarkdownEditor
            v-bind="componentField"
            class="min-h-24 resize-none"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
