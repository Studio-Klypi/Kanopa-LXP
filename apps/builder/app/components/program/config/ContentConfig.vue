<script setup lang="ts">
import type { Content, Stage } from '@kanopa/types';
import { useForm } from 'vee-validate';
import ConditionsConfig from '~/components/program/entities/ConditionsConfig.vue';

const stage = inject<Ref<Stage>>('stage')!;
const content = inject<Ref<Content>>('content')!;

const store = useProgram();
const { lang, loading } = storeToRefs(store);

const form = useForm({
  initialValues: {
    required: content.value.required,
  },
});

const { status } = useAutosave(
  () => form.values,
  async values =>
    store.updateContent(stage.value.id, content.value.id, {
      title: content.value.title,
      required: values.required,
    }),
  {
    validate: () => form.values,
  },
);

async function handleDuplicate() {
  const created = await store.duplicateContent(stage.value.id, content.value.id);
  if (created)
    navigateTo(
      useProgramLink(`/stages/${stage.value.id}/contents/${created.id}`).value,
    );
}

async function handleDelete() {
  const contents = stage.value.contents;
  const index = contents.findIndex(c => c.id === content.value.id);
  const previous = index > 0 ? contents[index - 1] : null;

  const destination = previous
    ? useProgramLink(`/stages/${stage.value.id}/contents/${previous.id}`).value
    : useProgramLink(`/stages/${stage.value.id}`).value;

  // Navigate away before pruning the content from the store: once this is
  // the content currently being displayed, removing it from `stage.contents`
  // makes the page's `content` computed turn null before the route catches
  // up, crashing this panel (and `ConditionsConfig`) on a null dereference.
  await navigateTo(destination);
  await store.deleteContent(stage.value.id, content.value.id);
}
</script>

<template>
  <div class="min-h-full flex flex-col gap-4">
    <header class="pb-4 border-b">
      <p class="text-lg font-semibold">
        Réglages du contenu
      </p>
      <p class="text-xs text-muted-foreground">
        {{ stage.title[lang] }} • {{ content.title[lang] }}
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
              {{ $t("program.content.config.required.title") }}
            </UiFormLabel>
            <UiFormDescription>
              {{ $t("program.content.config.required.description") }}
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

      <ConditionsConfig
        :stage-id="stage.id"
        :content-id="content.id"
      />
    </main>

    <footer
      class="pt-4 border-t flex flex-col gap-2 @xl/page:flex-row @xl/page:items-center mt-auto @xl/page:*:flex-1"
    >
      <UiButton
        variant="outline"
        size="sm"
        :disabled="loading.duplicate.content.includes(content.id)"
        @click="handleDuplicate"
      >
        {{ $t("common.buttons.duplicate.default") }}
        <UiSpinner v-if="loading.duplicate.content.includes(content.id)" />
      </UiButton>
      <UiConfirmDialog
        trigger
        @on-confirm="handleDelete"
      >
        <UiButton
          variant="softDestructive"
          size="sm"
          :disabled="loading.delete.content.includes(content.id)"
        >
          {{ $t("common.buttons.delete.default") }}
          <UiSpinner v-if="loading.delete.content.includes(content.id)" />
        </UiButton>

        <template #title>
          {{ $t("program.content.delete.title") }}
        </template>
        <template #description>
          {{ $t("program.content.delete.description") }}
        </template>
        <template #action>
          {{ $t("common.buttons.delete.content") }}
        </template>
      </UiConfirmDialog>
    </footer>
  </div>
</template>
