<script setup lang="ts">
import { Plus } from '@lucide/vue';
import {
  type Nullable,
  type SectionTimeline,
  TimelineOrientation,
  TranslationUtils,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { type DragDropResult, useDropContainer } from '@kanopa/dnd';
import {
  type TimelineConfigPayload,
  timelineSchema,
} from '~/types/forms/sections/config/timeline-config.form.ts';
import TimelineStepItem from '~/components/program/sections/config/timeline/TimelineStepItem.vue';

type Item = TimelineConfigPayload['items'][number];

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionTimeline>;
}>();

const store = useProgram();
const { lang } = storeToRefs(store);

const selectedItemIndex = ref<number>(-1);

const form = useForm({
  validationSchema: toTypedSchema(timelineSchema),
  initialValues: {
    orientation: props.config?.orientation ?? TimelineOrientation.Vertical,
    items:
      props.config?.items.map(i => ({
        lineageId: i.lineageId,
        label: i.label,
        title: i.title,
        body: i.body ?? null,
        assetId: i.asset?.id ?? null,
        imageAlt: i.imageAlt ?? null,
      })) ?? [],
  },
  keepValuesOnUnmount: true,
});

function addStep() {
  const items = [...(form.values.items ?? [])];
  form.setFieldValue('items', [
    ...items,
    {
      lineageId: null,
      label: TranslationUtils.buildTranslation(),
      title: TranslationUtils.buildTranslation(),
      body: null,
      assetId: null,
      imageAlt: null,
    },
  ]);
}
function removeStep(index: number) {
  const items = [...(form.values.items ?? [])];
  items.splice(index, 1);
  if (selectedItemIndex.value === index) selectedItemIndex.value = -1;
  form.setFieldValue('items', items);
}

const itemsGroupId = `timeline-${props.sectionId}-items`;
const itemsEl = ref<HTMLElement | null>(null);
const { insertionIndex: itemInsertionIndex } = useDropContainer<Item>(
  itemsEl,
  {
    groupId: itemsGroupId,
    containerId: 'items',
    axis: 'vertical',
    onDrop: (result: DragDropResult<Item>) => {
      if (!result.to) return;
      const toIndex
        = result.from.index < result.to.index
          ? result.to.index - 1
          : result.to.index;

      const items = [...(form.values.items ?? [])];
      const selected
        = selectedItemIndex.value >= 0 ? items[selectedItemIndex.value] : null;

      const [moved] = items.splice(result.from.index, 1);
      if (!moved) return;
      items.splice(toIndex, 0, moved);

      form.setFieldValue('items', items);
      if (selected) selectedItemIndex.value = items.indexOf(selected);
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
          valid ? (form.values as TimelineConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <div
      ref="itemsEl"
      class="flex flex-col gap-1"
    >
      <TimelineStepItem
        v-for="(item, index) in form.values.items"
        :key="item.lineageId ?? `tmp_item_${index}`"
        :index
        :count="form.values.items?.length ?? 0"
        :group-id="itemsGroupId"
        :show-placeholder-before="itemInsertionIndex === index"
        :open="selectedItemIndex === index"
        :lang
        :item
        :asset="config?.items[index]?.asset"
        @update:open="(value) => (selectedItemIndex = value ? index : -1)"
        @remove="removeStep"
      />
      <div
        v-if="itemInsertionIndex === (form.values.items?.length ?? 0)"
        data-dnd-ignore="true"
        class="h-0.5 rounded-full bg-primary"
      />
    </div>

    <UiButton
      variant="outline"
      size="sm"
      class="self-start"
      @click="() => addStep()"
    >
      <Plus />
      {{ $t("common.buttons.add.step") }}
    </UiButton>
  </div>
</template>
