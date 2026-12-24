<script setup lang="ts">
import type { App, User } from '@kanopa/types';
import { AssetPurpose } from '@kanopa/types';
import { useForm } from 'vee-validate';
import { profileSchema } from '~/types/forms/account/settings/update-profile.form.ts';
import { toTypedSchema } from '@vee-validate/zod';
import AssetField from '~/components/storage/AssetField.vue';

const props = defineProps<{
  user: User;
  app: App;
}>();
const emit = defineEmits<{
  userUpdated: [User];
}>();

watch(
  () => props.user,
  (value) => {
    if (!value) return;
    resetForm(value);
  },
);

const { loading, send } = useUserProfileUpdate(props.app);
const { loading: avatarLoading, send: sendAvatar } = useUserAvatarUpdate(props.app);

async function handleAvatarChange(avatarAssetId: string | null) {
  const user = await sendAvatar(avatarAssetId);
  if (!user) return;
  emit('userUpdated', user);
}

const form = useForm({
  validationSchema: toTypedSchema(profileSchema),
  initialValues: {
    firstName: props.user.name.first,
    lastName: props.user.name.last,
    email: props.user.contacts.email,
    phone: props.user.contacts.phone ?? undefined,
    linkedin: props.user.contacts.linkedin ?? undefined,
    avatarAssetId: props.user.avatar?.id ?? null,
    preferences: {
      showEmail: props.user.preferences.showEmail,
      showPhone: props.user.preferences.showPhone,
      showLinkedin: props.user.preferences.showLinkedin,
    },
  },
});

const submit = form.handleSubmit(async (values) => {
  const user = await send(values);
  if (!user) return;
  emit('userUpdated', user);
  resetForm(user);
});
function resetForm(user?: User) {
  form.resetForm({
    values: {
      firstName: user?.name.first ?? props.user.name.first,
      lastName: user?.name.last ?? props.user.name.last,
      email: user?.contacts.email ?? props.user.contacts.email,
      phone: user?.contacts.phone ?? props.user.contacts.phone ?? undefined,
      linkedin:
        user?.contacts.linkedin ?? props.user.contacts.linkedin ?? undefined,
      avatarAssetId: user?.avatar?.id ?? props.user.avatar?.id ?? null,
      preferences: {
        showEmail:
          user?.preferences.showEmail ?? props.user.preferences.showEmail,
        showPhone:
          user?.preferences.showPhone ?? props.user.preferences.showPhone,
        showLinkedin:
          user?.preferences.showLinkedin ?? props.user.preferences.showLinkedin,
      },
    },
  });
}

onBeforeRouteLeave(() => {
  if (!form.meta.value.touched) return;

  const answer = confirm(
    'En quittant la page, vous allez perdre vos modifications, souhaitez-vous abandonner vos changement ?',
  );
  if (!answer) abortNavigation();
});
</script>

<template>
  <UiPage name="account.settings.profile">
    <form @submit="submit">
      <UiCard>
        <UiCardHeader>
          <UiCardTitle class="text-2xl">
            {{ $t("pages.account.settings.profile.title") }}
          </UiCardTitle>
        </UiCardHeader>

        <UiCardContent class="flex flex-col gap-6">
          <UiFormField
            v-slot="{ value, handleChange }"
            name="avatarAssetId"
          >
            <UiFormItem class="space-y-0 flex items-center gap-2">
              <UiFormControl>
                <AssetField
                  :model-value="value"
                  :asset="user.avatar"
                  :purpose="AssetPurpose.UserAvatar"
                  :disabled="loading || avatarLoading"
                  size="size-16"
                  variant="avatar"
                  :label="$t('pages.account.settings.profile.fields.avatar')"
                  @update:model-value="(v) => { handleChange(v); handleAvatarChange(v); }"
                >
                  <template #fallback>
                    {{ user.name.initials }}
                  </template>
                </AssetField>
              </UiFormControl>
            </UiFormItem>
          </UiFormField>

          <div class="grid grid-cols-1 gap-6 @xl/page:grid-cols-2">
            <UiFormField
              v-slot="{ componentField }"
              name="firstName"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{
                    $t("pages.account.settings.profile.fields.first-name.label")
                  }}
                </UiFormLabel>
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    :placeholder="
                      $t(
                        'pages.account.settings.profile.fields.first-name.placeholder',
                      )
                    "
                    :disabled="loading"
                  />
                </UiFormControl>
              </UiFormItem>
            </UiFormField>
            <UiFormField
              v-slot="{ componentField }"
              name="lastName"
            >
              <UiFormItem>
                <UiFormLabel>
                  {{
                    $t("pages.account.settings.profile.fields.last-name.label")
                  }}
                </UiFormLabel>
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    :placeholder="
                      $t(
                        'pages.account.settings.profile.fields.last-name.placeholder',
                      )
                    "
                    :disabled="loading"
                  />
                </UiFormControl>
              </UiFormItem>
            </UiFormField>
          </div>

          <p>{{ $t("pages.account.settings.profile.contacts") }}</p>

          <UiFormField
            v-slot="{ componentField }"
            name="email"
          >
            <UiFormItem>
              <UiFormLabel>
                {{ $t("pages.account.settings.profile.fields.email.label") }}
              </UiFormLabel>
              <div
                class="flex flex-col gap-2 @xl/page:flex-row @xl/page:items-center @xl/page:gap-4"
              >
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    type="email"
                    :placeholder="
                      $t(
                        'pages.account.settings.profile.fields.email.placeholder',
                      )
                    "
                    :disabled="loading"
                  />
                </UiFormControl>

                <UiFormField
                  v-slot="{ componentField: visibleComponentField }"
                  name="preferences.showEmail"
                >
                  <UiFormItem class="space-y-0 flex items-center gap-2">
                    <UiFormControl>
                      <UiSwitch
                        :disabled="loading"
                        :model-value="visibleComponentField.modelValue"
                        @update:model-value="
                          visibleComponentField['onUpdate:modelValue']
                        "
                      />
                    </UiFormControl>
                    <UiFormLabel>
                      {{ $t("pages.account.settings.profile.fields.visible") }}
                    </UiFormLabel>
                  </UiFormItem>
                </UiFormField>
              </div>
            </UiFormItem>
          </UiFormField>

          <UiFormField
            v-slot="{ componentField }"
            name="phone"
          >
            <UiFormItem>
              <UiFormLabel>
                {{ $t("pages.account.settings.profile.fields.phone.label") }}
              </UiFormLabel>
              <div
                class="flex flex-col gap-2 @xl/page:flex-row @xl/page:items-center @xl/page:gap-4"
              >
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    type="tel"
                    :placeholder="
                      $t(
                        'pages.account.settings.profile.fields.phone.placeholder',
                      )
                    "
                    :disabled="loading"
                  />
                </UiFormControl>

                <UiFormField
                  v-slot="{ componentField: visibleComponentField }"
                  name="preferences.showPhone"
                >
                  <UiFormItem class="space-y-0 flex items-center gap-2">
                    <UiFormControl>
                      <UiSwitch
                        :disabled="loading"
                        :model-value="visibleComponentField.modelValue"
                        @update:model-value="
                          visibleComponentField['onUpdate:modelValue']
                        "
                      />
                    </UiFormControl>
                    <UiFormLabel>
                      {{ $t("pages.account.settings.profile.fields.visible") }}
                    </UiFormLabel>
                  </UiFormItem>
                </UiFormField>
              </div>
            </UiFormItem>
          </UiFormField>

          <UiFormField
            v-slot="{ componentField }"
            name="linkedin"
          >
            <UiFormItem>
              <UiFormLabel>
                {{ $t("pages.account.settings.profile.fields.linkedin.label") }}
              </UiFormLabel>
              <div
                class="flex flex-col gap-2 @xl/page:flex-row @xl/page:items-center @xl/page:gap-4"
              >
                <UiFormControl>
                  <UiInput
                    v-bind="componentField"
                    :placeholder="
                      $t(
                        'pages.account.settings.profile.fields.linkedin.placeholder',
                      )
                    "
                    :disabled="loading"
                  />
                </UiFormControl>

                <UiFormField
                  v-slot="{ componentField: visibleComponentField }"
                  name="preferences.showLinkedin"
                >
                  <UiFormItem class="space-y-0 flex items-center gap-2">
                    <UiFormControl>
                      <UiSwitch
                        :disabled="loading"
                        :model-value="visibleComponentField.modelValue"
                        @update:model-value="
                          visibleComponentField['onUpdate:modelValue']
                        "
                      />
                    </UiFormControl>
                    <UiFormLabel>
                      {{ $t("pages.account.settings.profile.fields.visible") }}
                    </UiFormLabel>
                  </UiFormItem>
                </UiFormField>
              </div>
            </UiFormItem>
          </UiFormField>

          <p class="text-sm text-muted-foreground">
            {{ $t("pages.account.settings.profile.fields.visibility-caption") }}
          </p>
        </UiCardContent>

        <UiCardFooter
          class="flex flex-col @xl/page:flex-row @xl/page:items-center @xl/page:justify-between gap-2"
        >
          <NuxtLink
            :to="{ path: '/account/profile', query: { v: 'public' } }"
            class="text-sm font-medium underline-offset-4 underline text-primary hover:no-underline"
          >
            {{ $t("pages.account.settings.profile.see-public-profile") }}
          </NuxtLink>
          <UiButton
            type="submit"
            :disabled="loading"
          >
            {{ $t("common.buttons.save") }}
            <UiSpinner v-if="loading" />
          </UiButton>
        </UiCardFooter>
      </UiCard>
    </form>
  </UiPage>
</template>
