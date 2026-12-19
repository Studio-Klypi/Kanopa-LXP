<script setup lang="ts">
import { Check, GripVertical, Plus, Trash } from '@lucide/vue';
import {
  type Nullable,
  type SectionTaskList,
  TranslationUtils,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  tasklistConfigForm,
  type TaskListConfigPayload,
} from '~/types/forms/sections/config/tasklist-config.form.ts';

const props = defineProps<{
  stageId: string;
  contentId: string;
  sectionId: string;
  config: Nullable<SectionTaskList>;
}>();

const selectedTaskIndex = ref<number>(-1);

const store = useProgram();
const { lang } = storeToRefs(store);

const form = useForm({
  validationSchema: toTypedSchema(tasklistConfigForm),
  initialValues: {
    tasks:
      props.config?.tasks.map(t => ({
        lineageId: t.lineageId,
        label: t.label,
        description: t.description,
        required: t.required,
      })) ?? [],
  },
  keepValuesOnUnmount: true,
});

function addTask() {
  const tasks = form.values.tasks ?? [];
  form.setFieldValue('tasks', [
    ...tasks,
    {
      label: TranslationUtils.buildTranslation(),
      description: null,
      required: true,
    },
  ]);
}
function removeTask(index: number) {
  const tasks = [...(form.values.tasks ?? [])];
  tasks.splice(index, 1);
  if (selectedTaskIndex.value === index) selectedTaskIndex.value = -1;
  form.setFieldValue('tasks', tasks);
}
function toggleTaskRequired(index: number) {
  const tasks = [...(form.values.tasks ?? [])];
  const task = tasks[index];
  if (!task) return;

  tasks[index] = { ...task, required: !task.required };
  form.setFieldValue('tasks', tasks);
}

useAutosave(
  () => form.values,
  async values =>
    store.updateSectionConfig(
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
          valid ? (form.values as TaskListConfigPayload) : valid,
        ),
  },
);
</script>

<template>
  <div class="flex flex-col gap-3">
    <div
      v-for="(item, index) in form.values.tasks ?? []"
      :key="item.lineageId ?? `tmp_task_${index}`"
      class="flex items-center gap-3"
    >
      <GripVertical class="size-3.5 text-muted-foreground" />

      <UiCheckbox disabled />

      <UiCard
        v-if="selectedTaskIndex === index"
        class="flex-1 py-4 gap-4"
      >
        <UiCardContent class="flex flex-col gap-4 px-4">
          <div class="flex items-center justify-between gap-3">
            <UiFormField
              v-slot="{ componentField }"
              :name="`tasks[${index}].label.${lang}`"
            >
              <UiFormItem class="w-full">
                <UiFormControl>
                  <UiInput v-bind="componentField" />
                </UiFormControl>
              </UiFormItem>
            </UiFormField>

            <div class="flex items-center gap-1">
              <UiBadge
                :variant="
                  form.values.tasks?.[index]?.required ? 'default' : 'secondary'
                "
                class="cursor-pointer"
                @click="toggleTaskRequired(index)"
              >
                {{
                  $t(
                    `common.labels.${form.values.tasks?.[index]?.required ? "required" : "optional"}`,
                  )
                }}
              </UiBadge>

              <UiButton
                variant="outline"
                size="icon-sm"
                @click="() => (selectedTaskIndex = -1)"
              >
                <Check />
              </UiButton>
              <UiButton
                variant="softDestructive"
                size="icon-sm"
                @click="() => removeTask(index)"
              >
                <Trash />
              </UiButton>
            </div>
          </div>

          <UiFormField
            v-slot="{ componentField }"
            :name="`tasks[${index}].description.${lang}`"
          >
            <UiFormItem>
              <UiFormControl>
                <UiTextarea
                  v-bind="componentField"
                  class="h-24 resize-none"
                />
              </UiFormControl>
            </UiFormItem>
          </UiFormField>
        </UiCardContent>
      </UiCard>
      <div
        v-else
        class="flex-1 flex items-center justify-between gap-4"
      >
        <p
          class="flex-1"
          @click="selectedTaskIndex = index"
        >
          {{ item.label[lang] || "??" }}
        </p>

        <UiBadge
          :variant="
            form.values.tasks?.[index]?.required ? 'default' : 'secondary'
          "
          class="cursor-pointer"
          @click="toggleTaskRequired(index)"
        >
          {{
            $t(
              `common.labels.${form.values.tasks?.[index]?.required ? "required" : "optional"}`,
            )
          }}
        </UiBadge>
      </div>
    </div>

    <UiButton
      variant="outline"
      size="sm"
      class="self-start"
      @click="addTask"
    >
      <Plus />
      {{ $t("common.buttons.add.task") }}
    </UiButton>
  </div>
</template>
