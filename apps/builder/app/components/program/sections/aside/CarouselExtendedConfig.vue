<script setup lang="ts">
import type { Content, Section, Stage } from '@kanopa/types';

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;
</script>

<template>
  <div class="flex flex-col gap-4">
    <UiFormField
      v-slot="{ componentField }"
      name="loop"
    >
      <UiFormItem class="space-y-0 flex items-center gap-2 justify-between">
        <UiFormLabel>{{ $t("fields.loop") }}</UiFormLabel>
        <UiFormControl>
          <UiSwitch
            :model-value="componentField.modelValue"
            @update:model-value="componentField['onUpdate:modelValue']"
          />
        </UiFormControl>
      </UiFormItem>
    </UiFormField>
  </div>
</template>
