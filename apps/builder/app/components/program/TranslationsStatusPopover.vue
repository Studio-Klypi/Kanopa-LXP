<script setup lang="ts">
import type { Language } from '@kanopa/types';
import { TriangleAlert } from '@lucide/vue';
import type {
  MissingField,
  MissingTranslationNode,
  SectionTranslationPathStep,
} from '~/utils/translations.ts';

const store = useProgram();
const { partialLanguages } = storeToRefs(store);
const program = useActiveProgram();
const { t } = useI18n();

const ITEM_KIND_KEYS: Record<string, string> = {
  slide: 'translations.missing.item.slide',
  question: 'translations.missing.item.question',
  option: 'translations.missing.item.option',
  page: 'translations.missing.item.page',
  field: 'translations.missing.item.field',
  task: 'translations.missing.item.task',
  item: 'translations.missing.item.item',
};

function linkFor(
  node: MissingTranslationNode,
): string | { path: string; query: Record<string, string> } | null {
  const base = `/${program.value.id}`;

  switch (node.scope) {
    case 'stage':
      return `${base}/stages/${node.stageId}`;
    case 'content':
      return `${base}/stages/${node.stageId}/contents/${node.contentId}`;
    case 'section':
      return {
        path: `${base}/stages/${node.stageId}/contents/${node.contentId}`,
        query: { s: node.sectionId },
      };
    default:
      return null;
  }
}

function labelFor(node: MissingTranslationNode): string {
  if (node.scope === 'section') {
    return fallbackTranslation(node.title) || t(`sections.${node.sectionType}`);
  }
  if (node.scope === 'program') return t('translations.missing.program-item');

  return fallbackTranslation(node.title) || t('translations.missing.untitled');
}

function eyebrowFor(node: MissingTranslationNode): string {
  if (node.scope === 'section') return t(`sections.${node.sectionType}`);
  return t(`translations.missing.${node.scope}`);
}

function pathLabel(path: SectionTranslationPathStep[]): string {
  return path
    .map(step =>
      t(ITEM_KIND_KEYS[step.kind] ?? step.kind, { index: step.index }),
    )
    .join(' › ');
}

function fieldLabel(field: MissingField, language: Language): string {
  return t(field.fieldKey, { lang: language });
}

// only languages the author actually started translating show up here — a language
// nobody has touched isn't "in progress", so it never gets flagged as needing attention
const sections = computed(() =>
  partialLanguages.value.map((language) => {
    const items = store.missingTranslations(language).map(node => ({
      node,
      link: linkFor(node),
      label: labelFor(node),
      eyebrow: eyebrowFor(node),
    }));
    const totalFieldCount = items.reduce(
      (sum, item) => sum + item.node.fields.length,
      0,
    );

    return { language, items, totalFieldCount };
  }),
);
</script>

<template>
  <UiPopover>
    <UiPopoverTrigger as-child>
      <button
        type="button"
        class="flex items-center justify-center rounded-sm size-6 cursor-pointer text-amber-600 dark:text-amber-500 hover:bg-muted"
      >
        <TriangleAlert class="size-3.5" />
      </button>
    </UiPopoverTrigger>

    <UiPopoverContent
      align="start"
      class="w-80 p-0"
    >
      <header class="p-3 border-b">
        <p class="text-sm font-medium">
          {{ $t("translations.missing.trigger") }}
        </p>
      </header>

      <div class="max-h-96 overflow-y-auto p-1">
        <UiCollapsible
          v-for="section in sections"
          :key="section.language"
        >
          <UiCollapsibleTrigger
            as-child
            class="w-full"
          >
            <div
              class="flex items-center justify-between gap-2 rounded-sm p-2 text-sm cursor-pointer hover:bg-muted"
            >
              <span class="flex items-center gap-2">
                <span
                  class="block size-1.5 rounded-full shrink-0 bg-amber-600 dark:bg-amber-500"
                />
                <span class="font-medium">{{
                  $t(`common.languages.${section.language}`)
                }}</span>
              </span>

              <span class="text-xs text-muted-foreground">
                {{
                  $t(
                    "translations.missing.field-count",
                    section.totalFieldCount,
                    {
                      named: { count: section.totalFieldCount },
                    },
                  )
                }}
              </span>
            </div>
          </UiCollapsibleTrigger>

          <UiCollapsibleContent class="flex flex-col gap-0.5 pb-1 pl-3">
            <UiCollapsible
              v-for="(item, index) in section.items"
              :key="index"
            >
              <UiCollapsibleTrigger
                as-child
                class="w-full"
              >
                <div
                  class="flex items-start justify-between gap-2 rounded-sm p-2 text-sm cursor-pointer hover:bg-muted"
                >
                  <div class="min-w-0">
                    <p class="text-xs text-muted-foreground">
                      {{ item.eyebrow }}
                    </p>
                    <p class="truncate">
                      {{ item.label }}
                    </p>
                  </div>

                  <UiBadge
                    variant="secondary"
                    class="shrink-0"
                  >
                    {{
                      $t(
                        "translations.missing.field-count",
                        item.node.fields.length,
                        {
                          named: { count: item.node.fields.length },
                        },
                      )
                    }}
                  </UiBadge>
                </div>
              </UiCollapsibleTrigger>

              <UiCollapsibleContent class="flex flex-col gap-0.5 pb-1 pl-3">
                <component
                  :is="item.link ? 'NuxtLink' : 'div'"
                  v-for="(field, fieldIndex) in item.node.fields"
                  :key="fieldIndex"
                  v-bind="item.link ? { to: item.link } : {}"
                  class="rounded-sm px-2 py-1 text-xs text-muted-foreground"
                  :class="
                    item.link
                      ? 'hover:bg-muted hover:text-foreground cursor-pointer'
                      : ''
                  "
                  @click="() => (store.lang = section.language)"
                >
                  <span v-if="pathLabel(field.path)">{{ pathLabel(field.path) }} — </span>{{ fieldLabel(field, section.language) }}
                </component>
              </UiCollapsibleContent>
            </UiCollapsible>
          </UiCollapsibleContent>
        </UiCollapsible>
      </div>

      <footer
        v-if="
          sections.some((section) =>
            section.items.some((item) => item.node.scope === 'program'),
          )
        "
        class="p-2 border-t"
      >
        <p class="text-xs text-muted-foreground px-1">
          {{ $t("translations.missing.program-hint") }}
        </p>
      </footer>
    </UiPopoverContent>
  </UiPopover>
</template>
