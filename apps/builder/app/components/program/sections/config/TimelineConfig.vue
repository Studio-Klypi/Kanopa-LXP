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
import {
  type TimelineConfigPayload,
  timelineSchema,
} from '~/types/forms/sections/config/timeline-config.form.ts';
import TimelineItemConfig from '~/components/program/sections/config/timeline/TimelineItemConfig.vue';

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
  form.setFieldValue('items', items);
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
          valid ? (form.values as TimelineConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <AutosaveError :status="status" />

    <div class="flex flex-col gap-1">
      <div
        v-for="(item, index) in form.values.items"
        :key="item.lineageId ?? `tmp_item_${index}`"
        class="flex gap-3"
      >
        <div
          class="shrink-0 flex flex-col items-center gap-1 text-muted"
          :class="{ 'text-primary': selectedItemIndex === index }"
        >
          <span
            class="size-3 rounded-full bg-current"
            @click="
              () =>
                (selectedItemIndex = selectedItemIndex === index ? -1 : index)
            "
          />
          <hr
            v-if="index < (form.values.items?.length ?? 0) - 1"
            class="w-0.5 flex-1 bg-current"
          >
        </div>

        <div class="flex-1 flex flex-col pb-2">
          <TimelineItemConfig
            v-if="selectedItemIndex === index"
            :lang
            :index
            :asset="config?.items[index]?.asset"
            @validate="() => (selectedItemIndex = -1)"
            @remove="removeStep"
          />
          <div
            v-else
            class="flex flex-col"
            @click="() => (selectedItemIndex = index)"
          >
            <p class="text-xs text-muted-foreground mb-1">
              {{ item.label[lang] || "??" }}
            </p>
            <p class="font-medium">
              {{ item.title[lang] || "??" }}
            </p>
            <p v-if="isFilled(item.body?.[lang])">
              {{ item.body?.[lang] }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <UiButton
      variant="link"
      size="sm"
      class="self-start px-0!"
      @click="() => addStep()"
    >
      <Plus />
      {{ $t("common.buttons.add.step") }}
    </UiButton>
  </div>
</template>
