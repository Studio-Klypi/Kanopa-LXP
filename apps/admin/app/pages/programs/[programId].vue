<script setup lang="ts">
import { MoreHorizontal, Wrench } from '@lucide/vue';
import {
  type Language,
  type List,
  StringUtils,
  TranslationUtils,
} from '@kanopa/types';
import ProgramActions from '~/components/programs/ProgramActions.vue';

const { locale } = useI18n();

const programId = useRoute().params.programId as string;
const store = usePrograms();
const { program, loading } = storeToRefs(store);

const organization = useActiveOrganization();

store.get(programId);

const availableLanguages = computed<List<Language>>(() => {
  if (!program.value) return [];
  return Object.keys(program.value).filter((lang) => {
    if (!TranslationUtils.isLanguage(lang)) return false;
    const value = program.value!.title[lang];
    return typeof value === 'string';
  }) as List<Language>;
});
</script>

<template>
  <UiPage name="program.details.home">
    <header>
      <UiCard class="flex flex-row items-center p-4">
        <UiCardContent class="flex-1 px-0 flex items-center gap-4">
          <span
            class="block size-16 aspect-square bg-linear-to-br rounded-md from-primary/60 to-primary"
          />

          <div class="flex flex-col">
            <template v-if="program">
              <h1 class="text-3xl font-semibold">
                {{
                  program.title[locale]
                    ?? program.title[organization.defaultLanguage]
                    ?? program.title[availableLanguages[0] as Language]
                    ?? "-"
                }}
              </h1>
              <p class="text-sm text-muted-foreground line-clamp-1">
                {{
                  program.description[locale]
                    ?? program.description[organization.defaultLanguage]
                    ?? program.description[availableLanguages[0] as Language]
                    ?? "-"
                }}
              </p>
            </template>
            <template v-else-if="loading.specimen">
              <UiSkeleton class="w-1/2 h-9" />
              <UiSkeleton class="w-1/2 h-4.5" />
            </template>
          </div>
        </UiCardContent>
        <UiCardFooter class="px-0 flex items-center gap-2">
          <template v-if="program">
            <ProgramActions
              :program
              :show-build="false"
              :show-open="false"
            >
              <UiButton
                variant="outline"
                size="icon"
              >
                <MoreHorizontal />
              </UiButton>
            </ProgramActions>
            <UiButton as-child>
              <NuxtLink
                :to="
                  StringUtils.replace(useRuntimeConfig().public.apps.builder, {
                    alias: organization.alias,
                    program: program.id,
                  })
                "
                external
              >
                <Wrench />
                {{ $t("common.buttons.build") }}
              </NuxtLink>
            </UiButton>
          </template>
          <template v-else-if="loading.specimen">
            <UiSkeleton class="size-9" />
            <UiSkeleton class="h-9 w-16 bg-primary" />
          </template>
        </UiCardFooter>
      </UiCard>
    </header>
  </UiPage>
</template>
