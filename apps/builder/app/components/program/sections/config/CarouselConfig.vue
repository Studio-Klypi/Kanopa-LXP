<script setup lang="ts">
import { Plus } from '@lucide/vue';
import type { Nullable, SectionCarousel } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { type DragDropResult, useDropContainer } from '@kanopa/dnd';
import {
  type CarouselConfigPayload,
  carouselConfigSchema,
} from '~/types/forms/sections/config/carousel-config.form.ts';
import CarouselSlideConfig from '~/components/program/sections/config/carousel/CarouselSlideConfig.vue';
import CarouselSlideItem from '~/components/program/sections/config/carousel/CarouselSlideItem.vue';

type Slide = CarouselConfigPayload['slides'][number];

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

const slidesGroupId = `carousel-${props.sectionId}-slides`;
const slidesEl = ref<HTMLElement | null>(null);
const { insertionIndex: slideInsertionIndex } = useDropContainer<Slide>(
  slidesEl,
  {
    groupId: slidesGroupId,
    containerId: 'slides',
    axis: 'horizontal',
    onDrop: (result: DragDropResult<Slide>) => {
      if (!result.to) return;
      const toIndex
        = result.from.index < result.to.index
          ? result.to.index - 1
          : result.to.index;

      const slides = [...(form.values.slides ?? [])];
      const selected
        = selectedSlideIndex.value >= 0 ? slides[selectedSlideIndex.value] : null;

      const [moved] = slides.splice(result.from.index, 1);
      if (!moved) return;
      slides.splice(toIndex, 0, moved);

      form.setFieldValue('slides', slides);
      if (selected) selectedSlideIndex.value = slides.indexOf(selected);
    },
  },
);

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

    <div
      ref="slidesEl"
      class="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3"
    >
      <CarouselSlideItem
        v-for="(slide, index) in form.values.slides"
        :key="slide.lineageId ?? `tmp_slide_${index}`"
        :index
        :group-id="slidesGroupId"
        :show-placeholder-before="slideInsertionIndex === index"
        :selected="selectedSlideIndex === index"
        :lang
        :slide
        :asset="config?.slides[index]?.asset"
        @select="(i) => (selectedSlideIndex = i === selectedSlideIndex ? -1 : i)"
      />

      <UiButton
        variant="dashed"
        data-dnd-ignore="true"
        class="aspect-video h-auto!"
        @click="addSlide"
      >
        <Plus />
        {{ $t("common.buttons.add.default") }}
      </UiButton>
    </div>
  </div>
</template>
