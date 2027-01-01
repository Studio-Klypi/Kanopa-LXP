<script setup lang="ts">
import { Plus } from '@lucide/vue';
import {
  type Nullable,
  type SectionTaskList,
  TranslationUtils,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { type DragDropResult, useDropContainer } from '@kanopa/dnd';
import {
  tasklistConfigForm,
  type TaskListConfigPayload,
} from '~/types/forms/sections/config/tasklist-config.form.ts';
import TaskListItem from '~/components/program/sections/config/tasklist/TaskListItem.vue';

type Task = TaskListConfigPayload['tasks'][number];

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

const tasksGroupId = `tasklist-${props.sectionId}-tasks`;
const tasksEl = ref<HTMLElement | null>(null);
const { insertionIndex: taskInsertionIndex } = useDropContainer<Task>(
  tasksEl,
  {
    groupId: tasksGroupId,
    containerId: 'tasks',
    axis: 'vertical',
    onDrop: (result: DragDropResult<Task>) => {
      if (!result.to) return;
      const toIndex
        = result.from.index < result.to.index
          ? result.to.index - 1
          : result.to.index;

      const tasks = [...(form.values.tasks ?? [])];
      const selected
        = selectedTaskIndex.value >= 0 ? tasks[selectedTaskIndex.value] : null;

      const [moved] = tasks.splice(result.from.index, 1);
      if (!moved) return;
      tasks.splice(toIndex, 0, moved);

      form.setFieldValue('tasks', tasks);
      if (selected) selectedTaskIndex.value = tasks.indexOf(selected);
    },
  },
);

const { status } = useAutosave(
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
    <AutosaveError :status="status" />

    <div
      ref="tasksEl"
      class="flex flex-col gap-0.5"
    >
      <TaskListItem
        v-for="(item, index) in form.values.tasks ?? []"
        :key="item.lineageId ?? `tmp_task_${index}`"
        :index
        :group-id="tasksGroupId"
        :show-placeholder-before="taskInsertionIndex === index"
        :open="selectedTaskIndex === index"
        :lang="lang"
        :required="!!form.values.tasks?.[index]?.required"
        :task="item"
        @update:open="(value) => (selectedTaskIndex = value ? index : -1)"
        @update:required="toggleTaskRequired"
        @remove="removeTask"
      />
      <div
        v-if="taskInsertionIndex === (form.values.tasks?.length ?? 0)"
        data-dnd-ignore="true"
        class="h-0.5 rounded-full bg-primary"
      />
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
