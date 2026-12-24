<script setup lang="ts">
import {
  type Nullable,
  type Organization,
  OrganizationRole,
  type User,
} from '@kanopa/types';

defineProps<{
  user: User;
  organization: Nullable<Organization>;
}>();

type View = 'me' | 'public';
const view = ref<View>((useRoute().query.v as View) ?? 'me');
const alias = ref<Nullable<string>>((useRoute().query.o as string) ?? null);

watch(
  view,
  (value) => {
    if (!value) view.value = 'me';
    navigateTo({
      query: {
        ...useRoute().query,
        v: value,
      },
      replace: true,
    });
    alias.value = null;
  },
  { immediate: true },
);
watch(alias, (value) => {
  navigateTo({
    query: {
      ...useRoute().query,
      o: value ?? undefined,
    },
    replace: true,
  });
  view.value = 'me';
});
</script>

<template>
  <UiPage name="account.profile">
    <UiContainer class="max-w-7xl flex flex-col gap-8">
      <header class="flex items-end justify-between">
        <article>
          <h1 class="text-3xl font-semibold">
            {{ $t("pages.account.profile.title") }}
          </h1>
          <p class="text-muted-foreground">
            {{ $t("pages.account.profile.description") }}
          </p>
        </article>

        <nav class="flex items-center gap-2">
          <UiTabs v-model="view">
            <UiTabsList class="border">
              <UiTabsTrigger value="me">
                {{ $t("pages.account.profile.views.me") }}
              </UiTabsTrigger>
              <UiTabsTrigger value="public">
                {{ $t("pages.account.profile.views.public") }}
              </UiTabsTrigger>
            </UiTabsList>
          </UiTabs>

          <UiButton
            variant="outline"
            as-child
          >
            <NuxtLink to="/account/settings">
              {{ $t("pages.account.profile.update") }}
            </NuxtLink>
          </UiButton>
        </nav>
      </header>

      <main class="flex flex-col gap-8">
        <UiCard>
          <UiCardContent class="flex items-center gap-6">
            <UiAvatar class="size-20">
              <UiAvatarImage
                v-if="user.avatar?.url"
                :src="user.avatar.url"
              />
              <UiAvatarFallback>{{ user.name.initials }}</UiAvatarFallback>
            </UiAvatar>

            <div class="flex flex-1 flex-col gap-2">
              <h2 class="text-2xl font-medium">
                {{ user.name.full }}
              </h2>
              <p class="text-sm text-muted-foreground">
                <template v-if="view === 'me'">
                  {{
                    $t("common.labels.member-of", user.organizations.length, {
                      named: { count: user.organizations.length },
                    })
                  }}
                  ·
                  {{
                    $t("common.labels.signed-up-since", {
                      date: useFormattedDate(user.createdAt, "MMMM yyyy"),
                    })
                  }}
                </template>
                <template v-else-if="view === 'public' && organization">
                  {{
                    $t(
                      `common.roles.${user.organizations.find((o) => o.id === organization?.id)?.role || OrganizationRole.Learner}`,
                    )
                  }}
                  · {{ organization?.name ?? "Kanopa" }}
                </template>
              </p>

              <div class="flex items-center gap-2 flex-wrap">
                <UiBadge
                  v-if="
                    user.contacts.linkedin
                      && (view === 'me' || user.preferences.showLinkedin)
                  "
                  :variant="
                    user.preferences.showLinkedin ? 'secondary' : 'dashed'
                  "
                >
                  {{
                    $t("pages.account.profile.intro.socials.linkedin", {
                      value: user.contacts.linkedin,
                    })
                  }}
                  <span
                    v-if="!user.preferences.showLinkedin"
                    class="lowercase"
                  >({{
                    $t("pages.account.profile.intro.socials.hidden")
                  }})</span>
                </UiBadge>
                <UiBadge
                  v-if="view === 'me' || user.preferences.showEmail"
                  :variant="user.preferences.showEmail ? 'secondary' : 'dashed'"
                >
                  {{
                    $t("pages.account.profile.intro.socials.email", {
                      value: user.contacts.email,
                    })
                  }}
                  <span
                    v-if="!user.preferences.showEmail"
                    class="lowercase"
                  >({{
                    $t("pages.account.profile.intro.socials.hidden")
                  }})</span>
                </UiBadge>
                <UiBadge
                  v-if="
                    user.contacts.phone
                      && (view === 'me' || user.preferences.showPhone)
                  "
                  :variant="user.preferences.showPhone ? 'secondary' : 'dashed'"
                >
                  {{
                    $t("pages.account.profile.intro.socials.phone", {
                      value: user.contacts.phone,
                    })
                  }}
                  <span
                    v-if="!user.preferences.showPhone"
                    class="lowercase"
                  >({{
                    $t("pages.account.profile.intro.socials.hidden")
                  }})</span>
                </UiBadge>
              </div>
            </div>

            <div
              class="flex items-center gap-6 *:flex *:flex-col *:items-center"
            >
              <div>
                <p class="text-2xl font-semibold">
                  0
                </p>
                <p class="text-sm text-muted-foreground">
                  {{ $t("pages.account.profile.intro.statistics.badges") }}
                </p>
              </div>
              <div>
                <p class="text-2xl font-semibold">
                  0
                </p>
                <p class="text-sm text-muted-foreground">
                  {{ $t("pages.account.profile.intro.statistics.finished") }}
                </p>
              </div>
              <div>
                <p class="text-2xl font-semibold">
                  0
                </p>
                <p class="text-sm text-muted-foreground">
                  {{ $t("pages.account.profile.intro.statistics.time") }}
                </p>
              </div>
            </div>
          </UiCardContent>
        </UiCard>

        <nav
          v-if="view === 'me'"
          class="flex items-center gap-2 overflow-x-auto"
        >
          <UiButton
            size="sm"
            class="rounded-full"
            :variant="!alias ? 'default' : 'outline'"
            @click="() => (alias = null)"
          >
            Toutes les organisations
          </UiButton>
          <UiButton
            v-for="org in user.organizations"
            :key="org.id"
            size="sm"
            class="rounded-full"
            :variant="alias === org.alias ? 'default' : 'outline'"
            @click="() => (alias = org.alias)"
          >
            {{ org.name }}
          </UiButton>
        </nav>

        <i18n-t
          v-if="view === 'me'"
          tag="p"
          keypath="pages.account.profile.footnote[0]"
          class="text-sm text-muted-foreground"
        >
          <template #link>
            <NuxtLink
              to="/account/settings"
              class="text-primary font-medium underline-offset-4 underline hover:no-underline"
            >{{ $t("pages.account.profile.footnote[1]") }}</NuxtLink>
          </template>
        </i18n-t>
      </main>
    </UiContainer>
  </UiPage>
</template>
