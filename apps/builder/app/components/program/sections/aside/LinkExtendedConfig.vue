<script setup lang="ts">
import {
  type Content,
  LinkDisplay,
  LinkTarget,
  type Section,
  type Stage,
} from '@kanopa/types';

const displayOptions = Object.values(LinkDisplay);
const openOptions = Object.values(LinkTarget);

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;
</script>

<template>
  <div class="flex flex-col gap-4">
    <UiFormField
      v-slot="{ componentField }"
      name="display"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.link-display") }}</UiFormLabel>
        <UiTabs
          :model-value="componentField.modelValue"
          @update:model-value="componentField['onUpdate:modelValue']"
        >
          <UiTabsList class="w-full">
            <UiTabsTrigger
              v-for="display in displayOptions"
              :key="display"
              :value="display"
            >
              {{ $t(`common.link-display.${display}`) }}
            </UiTabsTrigger>
          </UiTabsList>
        </UiTabs>
      </UiFormItem>
    </UiFormField>

    <UiFormField
      v-slot="{ componentField }"
      name="target"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.link-target") }}</UiFormLabel>
        <UiTabs
          :model-value="componentField.modelValue"
          @update:model-value="componentField['onUpdate:modelValue']"
        >
          <UiTabsList class="w-full">
            <UiTabsTrigger
              v-for="target in openOptions"
              :key="target"
              :value="target"
            >
              {{ $t(`common.link-target.${target}`) }}
            </UiTabsTrigger>
          </UiTabsList>
        </UiTabs>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
