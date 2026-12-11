<script setup lang="ts">
import { Clock, Eye, EyeOff, MailCheck, X } from '@lucide/vue';
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { createPasswordSchema } from '~/types/forms/create-password.form.ts';
import { StringUtils } from '@kanopa/types';

definePageMeta({
  layout: 'empty',
});

const { locale, locales } = useI18n();

const { organization } = storeToRefs(useOrganization());
const companyName = computed(() => organization.value?.name ?? 'Kanopa');
const initials = computed(() => {
  if (!organization.value) return 'KA';
  const parts = organization.value.name.split('-');
  return `${parts[0]![0]}${parts.length > 1 ? parts[1]![0] : ''}`;
});

const { t: token } = useRoute().query as { t: string };
const showPassword = ref<boolean>(false);

const {
  loading: recoveringToken,
  record,
  error,
} = useSignupTokenInspection(token!);
watch(record, (value) => {
  if (!value) return;
  form.resetForm({
    values: {
      firstName: value.firstName,
      lastName: value.lastName,
    },
  });
});

const store = useAuth();
const { user, loading } = storeToRefs(store);

const success = ref<boolean>(false);

const form = useForm({
  validationSchema: toTypedSchema(createPasswordSchema),
  keepValuesOnUnmount: true,
});
const submit = form.handleSubmit(async (values) => {
  success.value = await store.finalizeAccount(token!, values);
});

const passwordLevel = usePasswordLevel(computed(() => form.values.password));
const learnLink = computed(() => {
  if (!user.value) return null;
  if (user.value.organizations.length === 1)
    return StringUtils.replace(useRuntimeConfig().public.apps.learner, {
      alias: user.value.organizations[0]!.alias,
    });
  return useRuntimeConfig().public.apps.learner.replace('{alias}.', '');
});
</script>

<template>
  <UiPage
    name="finalize"
    class="grid grid-cols-1 items-start @xl/layout:items-stretch @xl/layout:grid-cols-2"
  >
    <section
      class="bg-primary text-primary-foreground flex flex-col gap-16 @xl/layout:grid @xl/layout:grid-rows-3 p-8 relative overflow-hidden isolate"
    >
      <div
        class="absolute bottom-0 right-0 w-3/4 -z-1 aspect-square translate-x-1/4 translate-y-1/3"
      >
        <span
          class="absolute inset-0 block aspect-square bg-current/10 rounded-full"
        />
        <span
          class="absolute size-1/3 top-10 left-10 block aspect-square bg-current/10 rounded-full"
        />
      </div>

      <article class="flex flex-col">
        <div class="flex items-center gap-3">
          <div
            class="aspect-square grid place-items-center size-8 bg-primary-foreground text-primary rounded-lg"
          >
            <p class="text-sm font-bold uppercase">
              {{ initials }}
            </p>
          </div>
          <p class="text-lg font-semibold capitalize">
            {{ companyName }}
          </p>
        </div>
      </article>
      <article class="flex flex-col gap-2 justify-center">
        <h1 class="text-5xl font-bold text-white">
          {{ $t("finalize.title") }}
        </h1>
        <p class="text-lg max-w-md">
          {{ $t("finalize.description") }}
        </p>
      </article>
      <article class="flex flex-col justify-end">
        <p class="text-sm opacity-50">
          {{ $t("boosted") }}
        </p>
      </article>
    </section>

    <section class="flex flex-col justify-center py-8">
      <UiContainer
        v-if="recoveringToken"
        class="max-w-sm flex flex-col items-center gap-8"
      >
        <UiSpinner />
      </UiContainer>
      <UiContainer
        v-else-if="error"
        class="max-w-sm flex flex-col gap-8"
      >
        <header class="grid auto-rows-min gap-2">
          <div
            class="mb-4 size-12 grid place-items-center bg-destructive/20 text-destructive rounded-full"
          >
            <Clock v-if="['used', 'expired'].includes(error)" />
            <X v-else />
          </div>

          <h2 class="text-3xl font-semibold">
            {{ $t(`finalize.error.${error}.title`) }}
          </h2>
          <p>{{ $t(`finalize.error.${error}.description`) }}</p>
        </header>

        <footer class="flex flex-col gap-2">
          <UiButton v-if="false">
            {{ $t(`finalize.error.${error}.action.primary`) }}
          </UiButton>
          <UiButton
            variant="link"
            as-child
          >
            <NuxtLink to="/login">
              {{ $t(`finalize.error.${error}.action.secondary`) }}
            </NuxtLink>
          </UiButton>
        </footer>
      </UiContainer>
      <UiContainer
        v-else-if="user && success"
        class="max-w-sm flex flex-col gap-8"
      >
        <header class="grid auto-rows-min gap-2">
          <div
            class="mb-4 size-12 grid place-items-center bg-primary/20 text-primary rounded-full"
          >
            <MailCheck />
          </div>

          <h2 class="text-3xl font-semibold">
            {{ $t("finalize.success.title") }}
          </h2>
          <p>{{ $t("finalize.success.description") }}</p>
        </header>

        <footer class="flex flex-col gap-2">
          <UiButton as-child>
            <NuxtLink
              :to="learnLink!"
              external
            >
              <template v-if="!user?.organizations.length">
                {{ $t("finalize.success.action.secondary") }}
              </template>
              <template v-else>
                {{ $t("finalize.success.action.primary") }}
              </template>
            </NuxtLink>
          </UiButton>
        </footer>
      </UiContainer>
      <UiContainer
        v-else-if="record"
        class="max-w-sm flex flex-col gap-8"
      >
        <header class="flex flex-col gap-2">
          <UiSelect v-model="locale">
            <UiSelectTrigger class="self-end mb-4">
              <UiSelectValue />
            </UiSelectTrigger>

            <UiSelectContent align="end">
              <UiSelectItem
                v-for="loc in locales"
                :key="loc.code"
                :value="loc.code"
              >
                {{ loc.name }}
              </UiSelectItem>
            </UiSelectContent>
          </UiSelect>

          <h2 class="text-3xl font-semibold">
            {{ $t("finalize.subtitle") }}
          </h2>
          <i18n-t
            tag="p"
            keypath="finalize.precision"
          >
            <template #email>
              <strong>{{ record.email }}</strong>
            </template>
          </i18n-t>
        </header>

        <form
          class="flex flex-col gap-6"
          @submit="submit"
        >
          <div class="flex flex-col gap-2">
            <div class="grid grid-cols-2 gap-6">
              <UiFormField
                v-slot="{ componentField }"
                name="firstName"
              >
                <UiFormItem>
                  <UiFormLabel>{{ $t("fields.first-name.label") }}</UiFormLabel>
                  <UiFormControl>
                    <UiInput
                      v-bind="componentField"
                      :placeholder="$t('fields.first-name.placeholder')"
                      :disabled="loading.finalize"
                    />
                  </UiFormControl>
                </UiFormItem>
              </UiFormField>
              <UiFormField
                v-slot="{ componentField }"
                name="lastName"
              >
                <UiFormItem>
                  <UiFormLabel>{{ $t("fields.last-name.label") }}</UiFormLabel>
                  <UiFormControl>
                    <UiInput
                      v-bind="componentField"
                      :placeholder="$t('fields.last-name.placeholder')"
                      :disabled="loading.finalize"
                    />
                  </UiFormControl>
                </UiFormItem>
              </UiFormField>
            </div>

            <p class="col-span-2 text-xs text-muted-foreground">
              {{ $t("finalize.name-description") }}
            </p>
          </div>

          <UiFormField
            v-slot="{ componentField }"
            name="password"
          >
            <UiFormItem>
              <UiFormLabel>
                {{ $t("fields.password.label") }}
              </UiFormLabel>
              <div class="relative">
                <UiFormControl>
                  <UiInput
                    :type="showPassword ? 'text' : 'password'"
                    v-bind="componentField"
                    :placeholder="$t('fields.password.placeholder')"
                    :disabled="loading.finalize"
                  />
                </UiFormControl>
                <UiButton
                  size="icon-sm"
                  variant="ghost"
                  class="absolute top-0.5 right-0.5"
                  type="button"
                  @click="showPassword = !showPassword"
                >
                  <EyeOff v-if="showPassword" />
                  <Eye v-else />
                </UiButton>
              </div>
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-1">
                  <span
                    v-for="i in 4"
                    :key="i"
                    class="flex-1 h-1 rounded-full bg-muted"
                    :class="{ 'bg-primary': i <= passwordLevel }"
                  />
                </div>
                <p class="text-xs font-medium">
                  {{ $t(`fields.password.levels[${passwordLevel - 1}]`) }}
                </p>
              </div>
              <ul class="pl-4 list-disc text-xs text-muted-foreground">
                <li
                  v-for="i in 5"
                  :key="i"
                >
                  {{ $t(`fields.password.criteria[${i - 1}]`) }}
                </li>
              </ul>
            </UiFormItem>
          </UiFormField>

          <footer class="flex flex-col">
            <UiButton
              type="submit"
              :disabled="loading.finalize"
            >
              {{ $t("finalize.action") }}
              <UiSpinner v-if="loading.finalize" />
            </UiButton>
          </footer>
        </form>
      </UiContainer>
    </section>
  </UiPage>
</template>
