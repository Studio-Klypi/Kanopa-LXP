<script setup lang="ts">
import type { Stage } from '@kanopa/types';
import { useForm } from 'vee-validate';
import ConditionsConfig from '~/components/program/entities/ConditionsConfig.vue';

const stage = inject<Ref<Stage>>('stage')!;

const store = useProgram();
const { lang, loading, program } = storeToRefs(store);

const form = useForm({
  initialValues: {
    required: stage.value.required,
  },
});

const { status } = useAutosave(
  () => form.values,
  async values =>
    store.updateStage(stage.value.id, {
      title: stage.value.title,
      description: stage.value.description,
      required: values.required,
    }),
  {
    validate: () => form.values,
  },
);

async function handleDuplicate() {
  const created = await store.duplicateStage(stage.value.id);
  if (created) navigateTo(useProgramLink(`/stages/${created.id}`).value);
}

async function handleDelete() {
  const stages = program.value!.draftVersion.stages;
  const index = stages.findIndex(s => s.id === stage.value.id);
  const previous = index > 0 ? stages[index - 1] : null;

  const destination = previous
    ? useProgramLink(`/stages/${previous.id}`).value
    : useProgramLink('/').value;

  // Same reasoning as ContentConfig: navigate away before pruning the stage
  // from the store, so nothing is left reading a stage that no longer exists.
  await navigateTo(destination);
  await store.deleteStage(stage.value.id);
}
</script>

<template>
  <div class="min-h-full flex flex-col gap-4">
    <header class="pb-4 border-b">
      <p class="text-lg font-semibold">
        Réglages du module
      </p>
      <p class="text-xs text-muted-foreground">
        {{ stage.title[lang] }}
      </p>
    </header>

    <AutosaveError :status="status" />

    <main class="flex flex-col gap-4">
      <UiFormField
        v-slot="{ componentField }"
        name="required"
      >
        <UiFormItem class="space-y-0 flex items-start justify-between">
          <div class="flex flex-col">
            <UiFormLabel>
              {{ $t("program.stage.config.required.title") }}
            </UiFormLabel>
            <UiFormDescription>
              {{ $t("program.stage.config.required.description") }}
            </UiFormDescription>
          </div>

          <UiFormControl>
            <UiSwitch
              :model-value="componentField.modelValue"
              @update:model-value="componentField['onUpdate:modelValue']"
            />
          </UiFormControl>
        </UiFormItem>
      </UiFormField>

      <UiSeparator />

      <ConditionsConfig :stage-id="stage.id" />
    </main>

    <footer
      class="pt-4 border-t flex flex-col gap-2 @xl/page:flex-row @xl/page:items-center mt-auto @xl/page:*:flex-1"
    >
      <UiButton
        variant="outline"
        size="sm"
        :disabled="loading.duplicate.stage.includes(stage.id)"
        @click="handleDuplicate"
      >
        {{ $t("common.buttons.duplicate.default") }}
        <UiSpinner v-if="loading.duplicate.stage.includes(stage.id)" />
      </UiButton>
      <UiConfirmDialog
        trigger
        @on-confirm="handleDelete"
      >
        <UiButton
          variant="softDestructive"
          size="sm"
          :disabled="loading.delete.stage.includes(stage.id)"
        >
          {{ $t("common.buttons.delete.default") }}
          <UiSpinner v-if="loading.delete.stage.includes(stage.id)" />
        </UiButton>

        <template #title>
          {{ $t("program.stage.delete.title") }}
        </template>
        <template #description>
          {{ $t("program.stage.delete.description") }}
        </template>
        <template #action>
          {{ $t("common.buttons.delete.stage") }}
        </template>
      </UiConfirmDialog>
    </footer>
  </div>
</template>
