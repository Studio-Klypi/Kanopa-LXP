<script setup lang="ts">
import type { Content, Section, SectionCarousel, Stage } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  carouselConfigExtForm,
  type CarouselConfigExtPayload,
} from '~/types/forms/sections/extended-config/carousel-config.ext.form.ts';

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;
const section = inject<Ref<Section>>('section')!;

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(carouselConfigExtForm),
  initialValues: {
    loop: (section.value.config as SectionCarousel)?.loop,
  },
  keepValuesOnUnmount: true,
});

const { status } = useAutosave(
  () => form.values,
  async values =>
    store.updateSectionConfig(
      stage.value.id,
      content.value.id,
      section.value.id,
      values,
    ),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) =>
          valid ? (form.values as CarouselConfigExtPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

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
