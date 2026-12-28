<script setup lang="ts">
import { Language } from '@kanopa/types';
import { CloudUpload, Eye } from '@lucide/vue';
import { useIntervalFn, useTimeAgoIntl } from '@vueuse/core';
import TranslationsStatusPopover from '~/components/program/TranslationsStatusPopover.vue';
import ProgramActions from '~/components/layout/ProgramActions.vue';

const languages = Object.values(Language);
const program = useActiveProgram();
const { locale } = useI18n();

const { lang, completeLanguages, partialLanguages } = storeToRefs(useProgram());

const updatedAt = computed(() => program.value.draftVersion.updatedAt);

const {
  timeAgoIntl: savedAt,
  pause,
  resume,
} = useTimeAgoIntl(() => new Date(updatedAt.value), {
  locale: locale.value,
  controls: true,
  scheduler: cb => useIntervalFn(cb, 15000, { immediateCallback: true }),
});

// a scheduled tick alone can leave `now` stale right after an autosave bumps updatedAt,
// making the freshly-saved timestamp look like it's in the future ("dans 14 secondes")
// until the next tick — restarting the scheduler re-syncs `now` the instant it happens
watch(updatedAt, () => {
  pause();
  resume();
});

const hasInProgressTranslations = computed(
  () => partialLanguages.value.length > 0,
);

function dotClassFor(language: Language): string {
  return translationStatusDotClass(
    language,
    completeLanguages.value,
    partialLanguages.value,
  );
}

function computeLink(path: string): string {
  return `/${program.value.id}/${path.startsWith('/') ? path.substring(1) : path}`;
}
</script>

<template>
  <header
    class="bg-background flex items-center justify-between p-3 gap-12 border-b"
  >
    <nav class="flex items-center gap-1">
      <ProgramActions />

      <UiButton
        variant="ghost"
        size="sm"
        as-child
      >
        <NuxtLink
          :to="computeLink('/')"
          active-class="bg-secondary text-secondary-foreground"
        >
          {{ $t("navigation.stages-and-contents") }}
        </NuxtLink>
      </UiButton>
      <template v-if="false">
        <UiButton
          variant="ghost"
          size="sm"
          as-child
        >
          <NuxtLink
            :to="computeLink('/badges')"
            active-class="bg-secondary text-secondary-foreground"
          >
            {{ $t("navigation.badges") }}
          </NuxtLink>
        </UiButton>
        <UiButton
          variant="ghost"
          size="sm"
          as-child
        >
          <NuxtLink
            :to="computeLink('/qualiopi-evaluations')"
            active-class="bg-secondary text-secondary-foreground"
          >
            {{ $t("navigation.qualiopi-evaluations") }}
          </NuxtLink>
        </UiButton>
        <UiButton
          variant="ghost"
          size="sm"
          as-child
        >
          <NuxtLink
            :to="computeLink('/notifications')"
            active-class="bg-secondary text-secondary-foreground"
          >
            {{ $t("navigation.notifications") }}
          </NuxtLink>
        </UiButton>
        <UiButton
          variant="ghost"
          size="sm"
          as-child
        >
          <NuxtLink
            :to="computeLink('/public-card')"
            active-class="bg-secondary text-secondary-foreground"
          >
            {{ $t("navigation.public-card") }}
          </NuxtLink>
        </UiButton>
      </template>
    </nav>

    <div class="flex items-center gap-2">
      <p
        v-if="program.draftVersion.updatedAt !== program.draftVersion.createdAt"
        class="text-xs text-muted-foreground"
      >
        {{ $t("header.saved", { time: savedAt }) }}
      </p>

      <div
        class="flex items-center h-8 rounded-md border border-input dark:bg-input/30 px-1 pr-0 gap-1"
        :class="{ 'px-0!': !hasInProgressTranslations }"
      >
        <template v-if="hasInProgressTranslations">
          <TranslationsStatusPopover />
          <div class="w-px h-4 bg-border" />
        </template>

        <UiSelect v-model="lang">
          <UiSelectTrigger
            size="sm"
            class="h-full border-0 shadow-none px-1.5 dark:bg-transparent"
            :class="{ 'pl-2.5': !hasInProgressTranslations }"
          >
            <UiSelectValue />
          </UiSelectTrigger>
          <UiSelectContent>
            <UiSelectItem
              v-for="language in languages"
              :key="language"
              :value="language"
            >
              <span
                class="block size-1.5 rounded-full shrink-0"
                :class="dotClassFor(language)"
              />
              <span>{{ $t(`common.languages.${language}`) }}</span>
            </UiSelectItem>
          </UiSelectContent>
        </UiSelect>
      </div>

      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            variant="outline"
            size="icon-sm"
            disabled
          >
            <Eye />
          </UiButton>
        </UiTooltipTrigger>
        <UiTooltipContent side="bottom">
          <p>{{ $t("header.preview") }}</p>
        </UiTooltipContent>
      </UiTooltip>

      <UiTooltip>
        <UiTooltipTrigger as-child>
          <UiButton
            size="icon-sm"
            disabled
          >
            <CloudUpload />
          </UiButton>
        </UiTooltipTrigger>
        <UiTooltipContent side="bottom">
          <p>
            {{ $t("header.publish", { version: program.nextVersionNumber }) }}
          </p>
        </UiTooltipContent>
      </UiTooltip>
    </div>
  </header>
</template>
