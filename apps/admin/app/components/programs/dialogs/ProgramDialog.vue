<script setup lang="ts">
import {
  type Language,
  type List,
  type Program,
  TranslationUtils,
} from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { programSchema } from '~/types/forms/programs/program.form.ts';

const props = withDefaults(
  defineProps<{
    program?: Program;
    trigger?: boolean;
  }>(),
  {
    trigger: false,
  },
);

const user = useActiveUser();
const availableLanguages = computed<List<Language>>(() => {
  if (!props.program) return [];
  return Object.keys(props.program).filter((lang) => {
    if (!TranslationUtils.isLanguage(lang)) return false;
    const value = props.program!.title[lang];
    return typeof value === 'string';
  }) as List<Language>;
});

const open = defineModel<boolean>('open', { default: false });
const configLang = ref<Language>(
  availableLanguages.value[0] ?? user.value.preferences.lang,
);

const store = usePrograms();
const { loading } = storeToRefs(store);
const isLoading = computed(() => loading.value.create || loading.value.save);

const form = useForm({
  validationSchema: toTypedSchema(programSchema),
  initialValues: {
    title: props.program?.title ?? {},
    description: props.program?.description ?? {},
  },
});
const submit = form.handleSubmit(async (values) => {
  open.value = !(await (props.program
    ? store.save(props.program.id, values)
    : store.create(values)));
});

watch(open, (value) => {
  if (!value) return;
  form.resetForm({
    values: {
      title: props.program?.title ?? {},
      description: props.program?.description ?? {},
    },
  });
});
</script>

<template>
  <UiDialog v-model:open="open">
    <UiDialogTrigger
      v-if="trigger"
      as-child
    >
      <slot />
    </UiDialogTrigger>

    <UiDialogContent>
      <form
        class="flex flex-col gap-6"
        @submit="submit"
      >
        <UiDialogHeader>
          <UiDialogTitle>
            {{ $t(`programs.dialog.title.${program ? "edit" : "new"}`) }}
          </UiDialogTitle>
        </UiDialogHeader>

        <div class="flex items-center justify-between gap-2">
          <p class="text-sm font-medium">
            {{ $t("common.fields.language.label") }}
          </p>
          <UiLanguageSelector v-model:value="configLang" />
        </div>

        <UiSeparator />

        <UiFormField
          v-slot="{ componentField }"
          :name="`title.${configLang}`"
        >
          <UiFormItem>
            <UiFormLabel>Titre</UiFormLabel>
            <UiFormControl>
              <UiInput
                v-bind="componentField"
                :disabled="isLoading"
              />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>

        <UiFormField
          v-slot="{ componentField }"
          :name="`description.${configLang}`"
        >
          <UiFormItem>
            <UiFormLabel>Description</UiFormLabel>
            <UiFormControl>
              <UiTextarea
                v-bind="componentField"
                class="min-h-32 resize-none"
                :disabled="isLoading"
              />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>

        <UiDialogFooter>
          <UiDialogClose as-child>
            <UiButton variant="secondary">
              {{ $t(`common.buttons.${program ? "cancel" : "close"}`) }}
            </UiButton>
          </UiDialogClose>
          <UiButton
            type="submit"
            :disabled="isLoading"
          >
            {{ $t(`common.buttons.${program ? "save" : "create"}`) }}
            <UiSpinner v-if="isLoading" />
          </UiButton>
        </UiDialogFooter>
      </form>
    </UiDialogContent>
  </UiDialog>
</template>
