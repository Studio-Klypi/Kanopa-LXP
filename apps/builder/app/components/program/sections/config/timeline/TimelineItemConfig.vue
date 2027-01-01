<script setup lang="ts">
import { Check, ImagePlus, Trash } from '@lucide/vue';
import type { Asset, Language, Nullable } from '@kanopa/types';
import { AssetPurpose } from '@kanopa/types';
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

// optional illustration: keep the dropzone out of the way until the author
// asks for it, unless an image is already there
const showImage = ref(!!props.asset);
</script>

<template>
  <UiCard class="py-4 gap-4 border-primary">
    <UiCardContent class="flex flex-col gap-3 px-4">
      <div class="flex items-end justify-between">
        <UiFormField
          v-slot="{ componentField }"
          :name="`items[${index}].label.${lang}`"
        >
          <UiFormItem>
            <UiFormLabel>{{ $t('fields.timeline.label', { lang }) }}</UiFormLabel>
            <UiFormControl>
              <UiInput
                class="w-min"
                v-bind="componentField"
              />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>

        <div class="flex items-center gap-2 shrink-0">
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
          <UiFormLabel>{{ $t('fields.timeline.title', { lang }) }}</UiFormLabel>
          <UiFormControl>
            <UiInput v-bind="componentField" />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiFormField
        v-slot="{ componentField }"
        :name="`items[${index}].body.${lang}`"
      >
        <UiFormItem>
          <UiFormLabel>{{ $t('fields.timeline.description', { lang }) }}</UiFormLabel>
          <UiFormControl>
            <UiTextarea
              v-bind="componentField"
              class="min-h-24 resize-none"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiButton
        v-if="!showImage"
        variant="outline"
        size="sm"
        class="self-start"
        @click="showImage = true"
      >
        <ImagePlus />
        {{ $t("common.buttons.add.image") }}
      </UiButton>

      <template v-else>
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
      </template>
    </UiCardContent>
  </UiCard>
</template>
