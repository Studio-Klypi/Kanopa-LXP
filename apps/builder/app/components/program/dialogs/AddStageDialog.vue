<script setup lang="ts">
import { Plus } from '@lucide/vue';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { createStageSchema } from '~/types/forms/stages/create-stage.form.ts';

const open = defineModel<boolean>('open', { default: false });

const store = useProgram();
const { lang, loading } = storeToRefs(store);

const form = useForm({
  validationSchema: toTypedSchema(createStageSchema),
});
const submit = form.handleSubmit(async (values) => {
  open.value = !(await store.createStage(values));
});
</script>

<template>
  <UiDialog v-model:open="open">
    <UiDialogTrigger as-child>
      <slot>
        <UiButton
          variant="ghost"
          size="icon-sm"
        >
          <Plus />
        </UiButton>
      </slot>
    </UiDialogTrigger>

    <UiDialogContent>
      <form
        class="flex flex-col gap-6"
        @submit="submit"
      >
        <UiDialogHeader>
          <UiDialogTitle>
            {{ $t("program.structure.add-module.title") }}
          </UiDialogTitle>
        </UiDialogHeader>

        <UiFormField
          v-slot="{ componentField }"
          :name="`title.${lang}`"
        >
          <UiFormItem>
            <UiFormLabel>
              {{ $t("program.structure.add-module.field.title.label") }}
              <span class="uppercase">({{ lang }})</span>
            </UiFormLabel>
            <UiFormControl>
              <UiInput
                v-bind="componentField"
                :placeholder="
                  $t('program.structure.add-module.field.title.placeholder')
                "
                :disabled="loading.create.stage"
              />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>

        <UiDialogFooter>
          <UiButton
            type="submit"
            :disabled="loading.create.stage"
          >
            {{ $t("program.structure.add-module.submit") }}
            <UiSpinner v-if="loading.create.stage" />
          </UiButton>
        </UiDialogFooter>
      </form>
    </UiDialogContent>
  </UiDialog>
</template>
