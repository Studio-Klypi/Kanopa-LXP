<script setup lang="ts">
import {
  type Language,
  type List,
  type Program,
  TranslationUtils,
} from '@kanopa/types';
import ProgramActions from '~/components/programs/ProgramActions.vue';

const { locale } = useI18n();
const organization = useActiveOrganization();

const props = defineProps<{
  program?: Program;
}>();

const availableLanguages = computed<List<Language>>(() => {
  if (!props.program) return [];
  return Object.keys(props.program).filter((lang) => {
    if (!TranslationUtils.isLanguage(lang)) return false;
    const value = props.program!.title[lang];
    return typeof value === 'string';
  }) as List<Language>;
});
</script>

<template>
  <NuxtLink
    v-if="program"
    :to="`/programs/${program.id}`"
  >
    <UiCard
      class="relative pt-0 overflow-hidden transition-colors duration-75 hover:border-primary"
    >
      <span class="aspect-video w-full bg-secondary" />

      <ProgramActions
        :program
        class="absolute top-2 right-2"
      />

      <UiCardHeader>
        <UiCardTitle>
          {{
            program.title[locale]
              ?? program.title[organization.defaultLanguage]
              ?? program.title[availableLanguages[0] as Language]
              ?? "-"
          }}
        </UiCardTitle>
        <UiCardDescription class="line-clamp-1">
          {{
            program.description[locale]
              ?? program.description[organization.defaultLanguage]
              ?? program.description[availableLanguages[0] as Language]
              ?? "-"
          }}
        </UiCardDescription>
      </UiCardHeader>
    </UiCard>
  </NuxtLink>
  <UiCard
    v-else
    class="relative pt-0 overflow-hidden transition-colors duration-75 hover:border-primary"
  >
    <UiSkeleton class="aspect-video w-full" />

    <UiCardHeader>
      <UiSkeleton class="h-6 w-1/2" />
      <UiSkeleton class="h-4.5 w-full" />
    </UiCardHeader>
  </UiCard>
</template>
