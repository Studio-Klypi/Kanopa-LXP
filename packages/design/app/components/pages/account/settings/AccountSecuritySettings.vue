<script setup lang="ts">
import { useForm } from 'vee-validate';
import { passwordSchema } from '~/types/forms/account/settings/update-password.form.ts';
import { toTypedSchema } from '@vee-validate/zod';
import type { App, User } from '@kanopa/types';

const props = defineProps<{
  app: App;
}>();
const emit = defineEmits<{
  userChanged: [User];
}>();

const { loading, send } = useUserPasswordUpdate(props.app);

const form = useForm({
  validationSchema: toTypedSchema(passwordSchema),
  initialValues: {
    logout: true,
  },
});
const submit = form.handleSubmit(async (values) => {
  const user = await send(values);
  if (!user) return;

  emit('userChanged', user);
  form.resetForm();
});
</script>

<template>
  <UiPage name="account.settings.security">
    <form @submit="submit">
      <UiCard>
        <UiCardHeader>
          <UiCardTitle class="text-2xl">
            {{ $t("pages.account.settings.security.title") }}
          </UiCardTitle>
        </UiCardHeader>

        <UiCardContent class="flex flex-col gap-6">
          <UiFormField
            v-slot="{ componentField }"
            name="current"
          >
            <UiFormItem>
              <UiFormLabel>
                {{
                  $t(
                    "pages.account.settings.security.fields.current-password.label",
                  )
                }}
              </UiFormLabel>
              <UiFormControl>
                <UiInput
                  v-bind="componentField"
                  type="password"
                  :placeholder="
                    $t(
                      'pages.account.settings.security.fields.current-password.placeholder',
                    )
                  "
                />
              </UiFormControl>
            </UiFormItem>
          </UiFormField>

          <UiFormField
            v-slot="{ componentField }"
            name="new"
          >
            <UiFormItem>
              <UiFormLabel>
                {{
                  $t(
                    "pages.account.settings.security.fields.new-password.label",
                  )
                }}
              </UiFormLabel>
              <UiFormControl>
                <UiInput
                  v-bind="componentField"
                  type="password"
                  :placeholder="
                    $t(
                      'pages.account.settings.security.fields.new-password.placeholder',
                    )
                  "
                />
              </UiFormControl>
            </UiFormItem>
          </UiFormField>

          <UiFormField
            v-slot="{ componentField }"
            name="confirm"
          >
            <UiFormItem>
              <UiFormLabel>
                {{
                  $t(
                    "pages.account.settings.security.fields.confirm-password.label",
                  )
                }}
              </UiFormLabel>
              <UiFormControl>
                <UiInput
                  v-bind="componentField"
                  type="password"
                  :placeholder="
                    $t(
                      'pages.account.settings.security.fields.confirm-password.placeholder',
                    )
                  "
                />
              </UiFormControl>
            </UiFormItem>
          </UiFormField>

          <UiFormField
            v-slot="{ componentField }"
            name="logout"
          >
            <UiFormItem class="space-y-0 flex items-center gap-2">
              <UiFormControl>
                <UiSwitch
                  :model-value="componentField.modelValue"
                  @update:model-value="componentField['onUpdate:modelValue']"
                />
              </UiFormControl>
              <UiFormLabel>
                {{ $t("pages.account.settings.security.fields.logout") }}
              </UiFormLabel>
            </UiFormItem>
          </UiFormField>

          <p class="text-sm text-muted-foreground">
            {{
              $t(
                "pages.account.settings.security.footnote",
                form.values.logout ? 2 : 1,
              )
            }}
          </p>
        </UiCardContent>

        <UiCardFooter>
          <UiButton
            type="submit"
            :disabled="loading"
          >
            {{ $t("pages.account.settings.security.action") }}
            <UiSpinner v-if="loading" />
          </UiButton>
        </UiCardFooter>
      </UiCard>
    </form>
  </UiPage>
</template>
