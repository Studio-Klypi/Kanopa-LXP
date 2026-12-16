<script setup lang="ts">
import { Check, Plus, Trash } from '@lucide/vue';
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
    },
  ]);
}
function removeStep(index: number) {
  const items = [...(form.values.items ?? [])];
  items.splice(index, 1);
  form.setFieldValue('items', items);
}

useAutosave(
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
          <UiCard
            v-if="selectedItemIndex === index"
            class="py-4 gap-4 border-primary"
          >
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
                        @click="() => (selectedItemIndex = -1)"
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
                        @click="() => removeStep(index)"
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
                    <UiInput v-bind="componentField" />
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
                    />
                  </UiFormControl>
                </UiFormItem>
              </UiFormField>
            </UiCardContent>
          </UiCard>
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
