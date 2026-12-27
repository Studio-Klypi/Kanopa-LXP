<script setup lang="ts">
import { Plus, Type } from '@lucide/vue';
import type { Nullable, SectionCarousel } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type CarouselConfigPayload,
  carouselConfigSchema,
} from '~/types/forms/sections/config/carousel-config.form.ts';
import CarouselSlideConfig from '~/components/program/sections/config/carousel/CarouselSlideConfig.vue';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionCarousel>;
}>();

const selectedSlideIndex = ref<number>(-1);

const store = useProgram();
const { lang } = storeToRefs(store);

const form = useForm({
  validationSchema: toTypedSchema(carouselConfigSchema),
  initialValues: {
    loop: props.config?.loop ?? false,
    slides:
      props.config?.slides.map(s => ({
        lineageId: s.lineageId,
        assetId: s.asset?.id ?? null,
        alt: s.alt,
        decorative: s.decorative,
        title: s.title,
        body: s.body,
      })) ?? [],
  },
  keepValuesOnUnmount: true,
});

function addSlide() {
  form.setFieldValue('slides', [
    ...(form.values.slides ?? []),
    {
      lineageId: null,
      assetId: null,
      alt: null,
      decorative: false,
      title: null,
      body: null,
    },
  ]);
}
function removeSlide(index: number) {
  const slides = [...(form.values.slides ?? [])];
  if (selectedSlideIndex.value === index) selectedSlideIndex.value = -1;
  slides.splice(index, 1);
  form.setFieldValue('slides', slides);
}

const { status } = useAutosave(
  () => form.values,
  async values =>
    await store.updateSectionConfig(
      props.stageId,
      props.contentId,
      props.sectionId,
      values,
    ),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) =>
          valid ? (form.values as CarouselConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <template v-if="selectedSlideIndex !== -1">
      <CarouselSlideConfig
        :key="
          form.values.slides?.[selectedSlideIndex]?.lineageId
            ?? `tmp_slide_${selectedSlideIndex}`
        "
        :lang
        :index="selectedSlideIndex"
        :asset="config?.slides[selectedSlideIndex]?.asset"
        @validate="() => (selectedSlideIndex = -1)"
        @remove="removeSlide"
      />

      <UiSeparator />
    </template>

    <div class="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
      <div
        v-for="(slide, index) in form.values.slides"
        :key="slide.lineageId ?? `tmp_slide_${index}`"
        class="flex flex-col gap-2 rounded-md cursor-pointer"
        @click="
          () => (selectedSlideIndex = index === selectedSlideIndex ? -1 : index)
        "
      >
        <div
          class="outline-offset-2 w-full aspect-video rounded-md overflow-hidden"
          :class="{ 'outline outline-primary': selectedSlideIndex === index }"
        >
          <div
            class="aspect-video w-full bg-muted grid place-items-center [&>svg]:size-4 [&>svg]:text-muted-foreground"
          >
            <img
              v-if="config?.slides[index]?.asset?.url"
              :src="config?.slides[index]?.asset?.url"
              :alt="slide.alt?.[lang] ?? ''"
              class="size-full object-cover"
            >
            <Type v-else />
          </div>
        </div>
        <p class="text-xs text-muted-foreground">
          {{ index + 1 }}. {{ slide.title?.[lang] || "" }}
        </p>
      </div>

      <UiButton
        variant="dashed"
        class="aspect-video h-auto!"
        @click="addSlide"
      >
        <Plus />
        {{ $t("common.buttons.add.default") }}
      </UiButton>
    </div>
  </div>
</template>
