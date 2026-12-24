<script setup lang="ts">
import { Check, Trash } from '@lucide/vue';
import type { Asset, Language, Nullable } from '@kanopa/types';
import { AssetPurpose } from '@kanopa/types';
import AssetField from '@kanopa/design/app/components/storage/AssetField.vue';

defineProps<{
  index: number;
  lang: Language;
  asset?: Nullable<Asset>;
}>();

defineEmits<{
  validate: [];
  remove: [number];
}>();
</script>

<template>
  <UiCard class="py-4 gap-4 border-primary">
    <UiCardContent class="flex flex-col gap-3 px-4">
      <div class="flex items-center justify-between">
        <UiFormField
          v-slot="{ componentField }"
          :name="`items[${index}].label.${lang}`"
        >
          <UiFormItem>
            <UiFormControl>
              <UiInput
                class="w-min"
                v-bind="componentField"
                :placeholder="$t('fields.timeline.label', { lang })"
              />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>

        <div class="flex items-center gap-2">
          <UiTooltip>
            <UiTooltipTrigger as-child>
              <UiButton
                variant="outline"
                size="icon-sm"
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
                size="icon-sm"
                @click="() => $emit('remove', index)"
              >
                <Trash />
              </UiButton>
            </UiTooltipTrigger>
            <UiTooltipContent>
              <p>{{ $t("common.buttons.delete.step") }}</p>
            </UiTooltipContent>
          </UiTooltip>
        </div>
      </div>

      <UiFormField
        v-slot="{ componentField }"
        :name="`items[${index}].title.${lang}`"
      >
        <UiFormItem>
          <UiFormControl>
            <UiInput
              v-bind="componentField"
              :placeholder="$t('fields.timeline.title', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-slot="{ componentField }"
        :name="`items[${index}].body.${lang}`"
      >
        <UiFormItem>
          <UiFormControl>
            <UiTextarea
              v-bind="componentField"
              class="min-h-24 resize-none"
              :placeholder="$t('fields.timeline.description', { lang })"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-slot="{ value, handleChange }"
        :name="`items[${index}].assetId`"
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
        :name="`items[${index}].imageAlt.${lang}`"
      >
        <UiFormItem>
          <UiFormLabel>{{ $t('fields.image.alt', { lang }) }}</UiFormLabel>
          <UiFormControl>
            <UiInput v-bind="componentField" />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>
    </UiCardContent>
  </UiCard>
</template>
