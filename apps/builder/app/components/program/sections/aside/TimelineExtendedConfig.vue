<script setup lang="ts">
import {
  type Content,
  type Section,
  type Stage,
  TimelineOrientation,
} from '@kanopa/types';

const orientations = Object.values(TimelineOrientation);

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;
</script>

<template>
  <div class="flex flex-col gap-4">
    <UiFormField
      v-slot="{ componentField }"
      name="orientation"
    >
      <UiFormItem>
        <UiFormLabel>{{ $t("fields.orientation") }}</UiFormLabel>
        <UiTabs
          :model-value="componentField.modelValue"
          @update:model-value="componentField['onUpdate:modelValue']"
        >
          <UiTabsList class="w-full">
            <UiTabsTrigger
              v-for="orientation in orientations"
              :key="orientation"
              :value="orientation"
            >
              {{ $t(`common.orientation.${orientation}`, 2) }}
            </UiTabsTrigger>
          </UiTabsList>
        </UiTabs>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
