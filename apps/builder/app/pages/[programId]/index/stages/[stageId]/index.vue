<script setup lang="ts">
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import {
  type UpdateStagePayload,
  updateStageSchema,
} from '~/types/forms/stages/update-stage.form.ts';

const stage = useActiveStage();
const { lang } = storeToRefs(useProgram());

const store = useProgram();

const form = useForm({
  validationSchema: toTypedSchema(updateStageSchema),
  initialValues: {
    title: stage.value.title,
  },
});

const { status } = useAutosave(
  () => form.values,
  values => store.updateStage(stage.value.id, values),
  {
    validate: () =>
      form
        .validate()
        .then(({ valid }) =>
          valid ? (form.values as UpdateStagePayload) : false,
        ),
  },
);
</script>

<template>
  <UiPage
    name="program.stage"
    class="gap-4"
  >
    <form @submit.prevent.stop>
      <UiCard>
        <UiCardHeader class="flex-row items-center justify-between">
          <UiCardTitle>
            {{ $t("program.stage.info.title") }}
          </UiCardTitle>

          <span class="text-muted-foreground text-xs">
            {{ status }}
          </span>
        </UiCardHeader>

        <UiCardContent class="flex flex-col gap-6">
          <UiFormField
            v-slot="{ componentField }"
            :name="`title.${lang}`"
          >
            <UiFormItem>
              <UiFormLabel>
                {{ $t("fields.title") }}
                <span class="uppercase">({{ lang }})</span>
              </UiFormLabel>
              <UiFormControl>
                <UiInput v-bind="componentField" />
              </UiFormControl>
            </UiFormItem>
          </UiFormField>
        </UiCardContent>
      </UiCard>
    </form>

    <UiCard>
      <UiCardHeader>
        <UiCardTitle>
          {{ $t("program.stage.unlocking.title") }}
        </UiCardTitle>
      </UiCardHeader>

      <UiCardContent>
        <UiEmpty>
          <UiEmptyHeader>
            <UiEmptyTitle>{{ $t("wip.title") }}</UiEmptyTitle>
            <UiEmptyDescription>{{ $t("wip.description") }}</UiEmptyDescription>
          </UiEmptyHeader>
        </UiEmpty>
      </UiCardContent>
    </UiCard>

    <UiCard class="bg-destructive/10 border-destructive">
      <UiCardContent class="flex items-center justify-between">
        <div class="flex flex-col gap-2">
          <UiCardTitle class="text-destructive">
            {{ $t("program.stage.delete.title") }}
          </UiCardTitle>
          <UiCardDescription class="max-w-prose">
            {{ $t("program.stage.delete.description") }}
          </UiCardDescription>
        </div>

        <UiButton
          variant="destructive"
          disabled
        >
          {{ $t("common.buttons.delete.stage") }}
        </UiButton>
      </UiCardContent>
    </UiCard>
  </UiPage>
</template>
