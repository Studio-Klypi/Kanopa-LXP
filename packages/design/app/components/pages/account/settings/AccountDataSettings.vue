<script setup lang="ts">
import type { App, User } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { dataSchema } from '~/types/forms/account/settings/export-data.form.ts';

const props = defineProps<{
  user: User;
  app: App;
}>();

const form = useForm({
  validationSchema: toTypedSchema(dataSchema),
  initialValues: {
    data: true,
    organizations: props.user.organizations.reduce<Record<string, boolean>>(
      (acc, curr) => {
        acc[curr.id] = true;
        return acc;
      },
      {} as Record<string, boolean>,
    ),
  },
});
const submit = form.handleSubmit(console.log); // todo: setup export data - @loicmaes

function handleOrganizationToggle(organizationId: string, state: boolean) {
  form.setFieldValue('organizations', {
    ...form.values.organizations,
    [organizationId]: state,
  });
}
</script>

<template>
  <UiPage
    name="account.settings.data"
    class="pt-6 gap-8"
  >
    <header>
      <h2 class="text-2xl font-semibold">
        {{ $t("pages.account.settings.data.title") }}
      </h2>
      <p class="text-muted-foreground">
        {{ $t("pages.account.settings.data.description") }}
      </p>
    </header>

    <form @submit="submit">
      <UiCard>
        <UiCardHeader>
          <UiCardTitle>
            {{ $t("pages.account.settings.data.download-data.title") }}
          </UiCardTitle>
          <UiCardDescription>
            {{ $t("pages.account.settings.data.download-data.description") }}
          </UiCardDescription>
        </UiCardHeader>

        <UiCardContent class="flex flex-col gap-6">
          <div class="flex flex-col gap-2">
            <UiLabel>
              {{
                $t(
                  "pages.account.settings.data.download-data.fields.account.label",
                )
              }}
            </UiLabel>

            <UiFormField
              v-slot="{ componentField }"
              name="data"
            >
              <UiFormItem class="space-y-0 flex items-center gap-2">
                <UiFormControl>
                  <UiCheckbox
                    :model-value="componentField.modelValue"
                    disabled
                  />
                </UiFormControl>
                <UiFormLabel class="font-normal! opacity-100!">
                  {{
                    $t(
                      "pages.account.settings.data.download-data.fields.account.value",
                    )
                  }}
                </UiFormLabel>
              </UiFormItem>
            </UiFormField>
          </div>

          <div class="flex flex-col gap-2">
            <UiLabel>
              {{
                $t(
                  "pages.account.settings.data.download-data.fields.organizations.label",
                )
              }}
            </UiLabel>

            <UiLabel
              v-for="organization in user.organizations"
              :key="organization.id"
              :for="organization.id"
              class="w-full cursor-pointer"
            >
              <UiCard class="flex-1 py-4! gap-4!">
                <UiCardContent class="flex items-center gap-2 px-4!">
                  <UiCheckbox
                    :id="organization.id"
                    :model-value="
                      form.values.organizations?.[organization.id] ?? false
                    "
                    @update:model-value="
                      (value) =>
                        handleOrganizationToggle(
                          organization.id,
                          value as boolean,
                        )
                    "
                  />

                  <UiAvatar>
                    <UiAvatarImage
                      v-if="organization.logoUrl"
                      :src="organization.logoUrl"
                    />
                    <UiAvatarFallback
                      :style="
                        useOrganizationThemeVars(organization, [
                          'primary',
                          'primary-foreground',
                        ]).value
                      "
                      class="bg-primary text-primary-foreground"
                    >
                      {{ organization.name.slice(0, 2) }}
                    </UiAvatarFallback>
                  </UiAvatar>

                  <div class="*:leading-none">
                    <p class="text-base! font-semibold">
                      {{ organization.name }}
                    </p>
                    <p class="font-normal! text-sm text-muted-foreground">
                      {{
                        $t(
                          "pages.account.settings.data.download-data.fields.organizations.description",
                        )
                      }}
                    </p>
                  </div>
                </UiCardContent>
              </UiCard>
            </UiLabel>
          </div>
        </UiCardContent>

        <UiCardFooter class="justify-end">
          <UiButton type="submit">
            {{ $t("pages.account.settings.data.download-data.action") }}
          </UiButton>
        </UiCardFooter>
      </UiCard>
    </form>

    <UiCard class="border-destructive/30">
      <UiCardHeader>
        <UiCardTitle class="text-destructive">
          {{ $t("pages.account.settings.data.delete-account.title") }}
        </UiCardTitle>
        <p class="text-sm text-muted-foreground">
          {{ $t("pages.account.settings.data.delete-account.description[0]") }}
        </p>
        <i18n-t
          tag="p"
          class="text-sm text-muted-foreground"
          keypath="pages.account.settings.data.delete-account.description[1]"
        >
          <template #organizations>
            <NuxtLink
              to="/account/settings/organizations"
              class="underline-offset-4 underline hover:no-underline text-primary font-medium"
            >
              {{ $t("pages.account.settings.navigation.organizations") }}
            </NuxtLink>
          </template>
        </i18n-t>
      </UiCardHeader>
      <UiCardFooter>
        <UiButton
          variant="outline"
          class="border-destructive! text-destructive! hover:bg-destructive/15!"
          disabled
        >
          {{ $t("pages.account.settings.data.delete-account.action") }}
        </UiButton>
      </UiCardFooter>
    </UiCard>
  </UiPage>
</template>
