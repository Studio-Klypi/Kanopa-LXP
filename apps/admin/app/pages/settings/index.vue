<script setup lang="ts">
import { organizationIdentitySchema } from '~/types/forms/organization/organization-identity.form.ts';
import { toTypedSchema } from '@vee-validate/zod';
import { useForm } from 'vee-validate';
import { AssetPurpose, Language, OrganizationType } from '@kanopa/types';
import AssetField from '@kanopa/design/app/components/storage/AssetField.vue';

const organization = useActiveOrganization();
const avatarVars = useOrganizationThemeVars(organization, [
  'primary',
  'primary-foreground',
]);

const store = useAuth();
const { loading } = storeToRefs(store);

const logoLoading = ref(false);
async function handleLogoChange(logoAssetId: string | null) {
  logoLoading.value = true;
  await store.updateOrganizationLogo(logoAssetId);
  logoLoading.value = false;
}

const form = useForm({
  validationSchema: toTypedSchema(organizationIdentitySchema),
  initialValues: {
    name: organization.value.name,
    alias: organization.value.alias,
    accentColor: organization.value.accentColor,
    logoAssetId: organization.value.logo?.id ?? null,
    defaultLanguage: organization.value.defaultLanguage,
    timezone: organization.value.timezone,
    type: organization.value.type,
    country: organization.value.country,
    legalName: organization.value.legalName ?? undefined,
    registrationNumber: organization.value.registrationNumber ?? undefined,
    activityDeclarationNumber:
      organization.value.activityDeclarationNumber ?? undefined,
    qualiopiCertified: organization.value.qualiopiCertified,
  },
  keepValuesOnUnmount: true,
});
const submit = form.handleSubmit(async (values) => {
  await store.saveOrganizationDetails(values);
});

watch(
  organization,
  (value) => {
    if (!value) return;
    resetForm();
  },
  { deep: true },
);
function resetForm() {
  form.resetForm({
    values: {
      name: organization.value.name,
      alias: organization.value.alias,
      accentColor: organization.value.accentColor,
      logoAssetId: organization.value.logo?.id ?? null,
      defaultLanguage: organization.value.defaultLanguage,
      timezone: organization.value.timezone,
      type: organization.value.type,
      country: organization.value.country,
      legalName: organization.value.legalName ?? undefined,
      registrationNumber: organization.value.registrationNumber ?? undefined,
      activityDeclarationNumber:
        organization.value.activityDeclarationNumber ?? undefined,
      qualiopiCertified: organization.value.qualiopiCertified,
    },
  });
}

const themePreview = useColorThemeVars(
  () => (form.values.accentColor as string) ?? '#FFFFFF',
);
</script>

<template>
  <UiPage name="settings.organization">
    <form
      class="flex flex-col gap-4"
      @submit="submit"
    >
      <UiCard>
        <UiCardHeader>
          <UiCardTitle class="text-lg">
            {{ $t("settings.organization.identity.title") }}
          </UiCardTitle>
        </UiCardHeader>

        <UiCardContent class="flex flex-col gap-6">
          <UiFormField
            v-slot="{ value, handleChange }"
            name="logoAssetId"
          >
            <UiFormItem class="space-y-0 flex items-center gap-2">
              <UiFormControl>
                <AssetField
                  :model-value="value"
                  :asset="organization.logo"
                  :purpose="AssetPurpose.OrgBranding"
                  :disabled="loading.save.organizationDetails || logoLoading"
                  size="size-12"
                  variant="avatar"
                  :label="$t('settings.organization.identity.fields.logo.change')"
                  fallback-class="bg-primary text-primary-foreground"
                  :fallback-style="avatarVars"
                  @update:model-value="(v) => { handleChange(v); handleLogoChange(v); }"
                >
                  <template #fallback>
                    {{ organization.name.slice(0, 2) }}
                  </template>
                </AssetField>
              </UiFormControl>
            </UiFormItem>
          </UiFormField>

          <div class="grid grid-cols-1 gap-6 @xl/page:grid-cols-2">
            <UiFormField
              v-slot="{ componentField }"
              name="name"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{ $t("settings.organization.identity.fields.name.label") }}
                </UiFormLabel>
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    :placeholder="
                      $t(
                        'settings.organization.identity.fields.name.placeholder',
                      )
                    "
                    :disabled="loading.save.organizationDetails"
                  />
                </UiFormControl>
              </UiFormItem>
            </UiFormField>

            <UiFormField
              v-slot="{ componentField }"
              name="alias"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{ $t("settings.organization.identity.fields.alias.label") }}
                </UiFormLabel>
                <div class="h-9 flex border rounded-md overflow-hidden">
                  <div
                    class="bg-muted text-muted-foreground text-sm font-medium flex items-center justify-between px-3 border-r"
                  >
                    <p>https://</p>
                  </div>
                  <UiFormControl>
                    <UiInput
                      class="border-none ring-none"
                      v-bind="componentField"
                      :placeholder="
                        $t(
                          'settings.organization.identity.fields.alias.placeholder',
                        )
                      "
                      :disabled="loading.save.organizationDetails"
                    />
                  </UiFormControl>
                  <div
                    class="bg-muted text-muted-foreground text-sm font-medium flex items-center justify-between px-3 border-l"
                  >
                    <p>.kanopa.app</p>
                  </div>
                </div>
              </UiFormItem>
            </UiFormField>
          </div>
        </UiCardContent>
      </UiCard>
      <UiCard>
        <UiCardHeader>
          <UiCardTitle class="text-lg">
            {{ $t("settings.organization.appearance.title") }}
          </UiCardTitle>
          <UiCardDescription>
            {{ $t("settings.organization.appearance.description") }}
          </UiCardDescription>
        </UiCardHeader>

        <UiCardContent class="flex flex-col gap-6">
          <UiFormField
            v-slot="{ componentField }"
            name="accentColor"
          >
            <UiFormItem>
              <UiFormLabel>
                {{
                  $t(
                    "settings.organization.appearance.fields.accent-color.label",
                  )
                }}
              </UiFormLabel>
              <div class="flex items-center gap-2">
                <UiColorPicker
                  type="hex"
                  :value="componentField.modelValue"
                  :swatches="[]"
                  hide-default-swatches
                  hide-input
                  @value-change="
                    (value) =>
                      componentField['onUpdate:modelValue']!(
                        value.hex.replace('#', ''),
                      )
                  "
                >
                  <span
                    class="block size-10 rounded-md bg-primary"
                    :style="themePreview.light"
                  />
                </UiColorPicker>
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    :placeholder="
                      $t(
                        'settings.organization.appearance.fields.accent-color.placeholder',
                      )
                    "
                    :disabled="loading.save.organizationDetails"
                  />
                </UiFormControl>
              </div>
            </UiFormItem>
          </UiFormField>

          <div
            class="grid grid-cols-1 gap-3 @xl/page:grid-cols-2 *:bg-safe-background *:border *:rounded-md *:p-4 *:flex *:flex-col *:gap-3"
          >
            <div
              class="light"
              :style="themePreview.light"
            >
              <p class="text-muted-foreground text-xs font-medium">
                {{ $t("settings.organization.appearance.themes.light") }}
              </p>

              <UiProgress :model-value="65" />

              <UiButton class="self-start">
                {{ $t("common.buttons.resume") }}
              </UiButton>
            </div>
            <div
              class="dark"
              :style="themePreview.dark"
            >
              <p class="text-muted-foreground text-xs font-medium">
                {{ $t("settings.organization.appearance.themes.dark") }}
              </p>

              <UiProgress :model-value="65" />

              <UiButton class="self-start">
                {{ $t("common.buttons.resume") }}
              </UiButton>
            </div>
          </div>
        </UiCardContent>
      </UiCard>
      <UiCard>
        <UiCardHeader>
          <UiCardTitle class="text-lg">
            {{ $t("settings.organization.language.title") }}
          </UiCardTitle>
          <UiCardDescription>
            {{ $t("settings.organization.language.caption") }}
          </UiCardDescription>
        </UiCardHeader>

        <UiCardContent>
          <div class="grid grid-cols-1 @xl/page:grid-cols-2 gap-6">
            <UiFormField
              v-slot="{ componentField }"
              name="defaultLanguage"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{
                    $t(
                      "settings.organization.language.fields.default-language.label",
                    )
                  }}
                </UiFormLabel>

                <UiSelect
                  v-bind="componentField"
                  :disabled="loading.save.organizationDetails"
                >
                  <UiFormControl>
                    <UiSelectTrigger class="w-full">
                      <UiSelectValue
                        :placeholder="
                          $t(
                            'settings.organization.language.fields.default-language.placeholder',
                          )
                        "
                      />
                    </UiSelectTrigger>
                  </UiFormControl>

                  <UiSelectContent>
                    <UiSelectItem
                      v-for="lang in Object.values(Language)"
                      :key="lang"
                      :value="lang"
                    >
                      {{ $t(`common.languages.${lang}`) }}
                    </UiSelectItem>
                  </UiSelectContent>
                </UiSelect>
              </UiFormItem>
            </UiFormField>

            <UiFormField
              v-slot="{ componentField }"
              name="timezone"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{
                    $t("settings.organization.language.fields.timezone.label")
                  }}
                </UiFormLabel>
                <UiSelect
                  v-bind="componentField"
                  :disabled="loading.save.organizationDetails"
                >
                  <UiFormControl>
                    <UiSelectTrigger class="w-full">
                      <UiSelectValue
                        :placeholder="
                          $t(
                            'settings.organization.language.fields.timezone.placeholder',
                          )
                        "
                      />
                    </UiSelectTrigger>
                  </UiFormControl>
                  <UiSelectContent>
                    <UiSelectItem
                      v-for="item in useTimeZones()"
                      :key="item"
                      :value="item"
                    >
                      {{ item }}
                    </UiSelectItem>
                  </UiSelectContent>
                </UiSelect>
              </UiFormItem>
            </UiFormField>
          </div>
        </UiCardContent>
      </UiCard>
      <UiCard>
        <UiCardHeader>
          <UiCardTitle class="text-lg">
            {{ $t("settings.organization.legal.title") }}
          </UiCardTitle>
          <UiCardDescription>
            {{ $t("settings.organization.legal.description") }}
          </UiCardDescription>
        </UiCardHeader>

        <UiCardContent class="flex flex-col gap-6">
          <div class="grid grid-cols-1 @xl/page:grid-cols-2 gap-6">
            <UiFormField
              v-slot="{ componentField }"
              name="type"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{ $t("settings.organization.legal.fields.type.label") }}
                </UiFormLabel>

                <UiSelect
                  v-bind="componentField"
                  :disabled="loading.save.organizationDetails"
                >
                  <UiFormControl>
                    <UiSelectTrigger class="w-full">
                      <UiSelectValue
                        :placeholder="
                          $t(
                            'settings.organization.legal.fields.type.placeholder',
                          )
                        "
                      />
                    </UiSelectTrigger>
                  </UiFormControl>

                  <UiSelectContent>
                    <UiSelectItem
                      v-for="type in Object.values(OrganizationType)"
                      :key="type"
                      :value="type"
                    >
                      {{ $t(`common.organization-types.${type}.title`) }}
                    </UiSelectItem>
                  </UiSelectContent>
                </UiSelect>
              </UiFormItem>
            </UiFormField>

            <UiFormField
              v-slot="{ componentField }"
              name="country"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{ $t("settings.organization.legal.fields.country.label") }}
                </UiFormLabel>
                <UiSelect
                  v-bind="componentField"
                  :disabled="true || loading.save.organizationDetails"
                >
                  <UiFormControl>
                    <UiSelectTrigger class="w-full">
                      <UiSelectValue
                        :placeholder="
                          $t(
                            'settings.organization.legal.fields.country.placeholder',
                          )
                        "
                      />
                    </UiSelectTrigger>
                  </UiFormControl>
                  <UiSelectContent>
                    <UiSelectItem value="FR">
                      France
                    </UiSelectItem>
                  </UiSelectContent>
                </UiSelect>
              </UiFormItem>
            </UiFormField>
          </div>
          <div class="grid grid-cols-1 @xl/page:grid-cols-2 gap-6">
            <UiFormField
              v-slot="{ componentField }"
              name="legalName"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{
                    $t("settings.organization.legal.fields.legal-name.label")
                  }}
                </UiFormLabel>
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    :placeholder="
                      $t(
                        'settings.organization.legal.fields.legal-name.placeholder',
                      )
                    "
                    :disabled="loading.save.organizationDetails"
                  />
                </UiFormControl>
              </UiFormItem>
            </UiFormField>

            <UiFormField
              v-slot="{ componentField }"
              name="registrationNumber"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{
                    $t(
                      "settings.organization.legal.fields.registration-number.label",
                    )
                  }}
                </UiFormLabel>
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    :placeholder="
                      $t(
                        'settings.organization.legal.fields.registration-number.placeholder',
                      )
                    "
                    :disabled="loading.save.organizationDetails"
                  />
                </UiFormControl>
              </UiFormItem>
            </UiFormField>
          </div>

          <UiFormField
            v-if="form.values.type === OrganizationType.LearningProvider"
            v-slot="{ componentField }"
            name="activityDeclarationNumber"
          >
            <UiFormItem>
              <UiFormLabel>
                {{
                  $t(
                    "settings.organization.legal.fields.activity-declaration-number.label",
                  )
                }}
              </UiFormLabel>
              <UiFormControl>
                <UiInput
                  v-bind="componentField"
                  :placeholder="
                    $t(
                      'settings.organization.legal.fields.activity-declaration-number.placeholder',
                    )
                  "
                  :disabled="loading.save.organizationDetails"
                />
              </UiFormControl>
            </UiFormItem>
          </UiFormField>

          <UiFormField
            v-if="form.values.type === OrganizationType.LearningProvider"
            v-slot="{ componentField }"
            name="qualiopiCertified"
          >
            <UiFormItem class="space-y-0 flex items-center gap-2">
              <UiFormControl>
                <UiCheckbox
                  v-bind="componentField"
                  :disabled="loading.save.organizationDetails"
                />
              </UiFormControl>
              <UiFormLabel>
                {{
                  $t("settings.organization.legal.fields.qualiopi-certified")
                }}
              </UiFormLabel>
            </UiFormItem>
          </UiFormField>
        </UiCardContent>
      </UiCard>

      <footer class="flex justify-end">
        <UiButton
          type="submit"
          :disabled="loading.save.organizationDetails"
        >
          {{ $t("common.buttons.save") }}
          <UiSpinner v-if="loading.save.organizationDetails" />
        </UiButton>
      </footer>
    </form>
  </UiPage>
</template>
