<script setup lang="ts">
import type { Language } from '@kanopa/types';
import type {
  MissingField,
  MissingTranslationNode,
  SectionTranslationPathStep,
} from '~/utils/translations.ts';

const props = defineProps<{
  language: Language;
}>();

const store = useProgram();
const { completeLanguages, partialLanguages } = storeToRefs(store);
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

const dotClass = computed(() => {
  if (completeLanguages.value.includes(props.language)) {
    return 'bg-emerald-600 dark:bg-emerald-500';
  }
  if (partialLanguages.value.includes(props.language)) {
    return 'bg-amber-600 dark:bg-amber-500';
  }
  return 'bg-current/75';
});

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
    .map(step => t(ITEM_KIND_KEYS[step.kind] ?? step.kind, { index: step.index }))
    .join(' › ');
}

function fieldLabel(field: MissingField): string {
  return t(field.fieldKey, { lang: props.language });
}

const items = computed(() =>
  store.missingTranslations(props.language).map(node => ({
    node,
    link: linkFor(node),
    label: labelFor(node),
    eyebrow: eyebrowFor(node),
  })),
);

// a language that hasn't been started yet would list the entire program back at the
// user — not actionable, so it gets a simple notice instead of the full breakdown
const notStarted = computed(
  () =>
    !completeLanguages.value.includes(props.language)
    && !partialLanguages.value.includes(props.language),
);
const totalFieldCount = computed(() =>
  items.value.reduce((sum, item) => sum + item.node.fields.length, 0),
);
</script>

<template>
  <UiPopover>
    <UiPopoverTrigger as-child>
      <button
        type="button"
        class="ml-1 block size-1.25 rounded-full cursor-pointer"
        :class="dotClass"
        @click="() => (store.lang = language)"
      />
    </UiPopoverTrigger>

    <UiPopoverContent
      align="start"
      class="w-80 p-0"
    >
      <header class="p-3 border-b">
        <p class="text-sm font-medium">
          {{ $t('translations.missing.heading', { lang: language.toUpperCase() }) }}
        </p>
      </header>

      <div class="max-h-80 overflow-y-auto p-1">
        <div
          v-if="!items.length"
          class="p-3"
        >
          <p class="text-sm text-muted-foreground">
            {{ $t('translations.missing.all-complete') }}
          </p>
        </div>

        <div
          v-else-if="notStarted"
          class="p-3"
        >
          <p class="text-sm text-muted-foreground">
            {{ $t('translations.missing.not-started') }}
          </p>
          <p class="text-xs text-muted-foreground mt-1">
            {{
              $t('translations.missing.not-started-count', totalFieldCount, {
                named: { count: totalFieldCount },
              })
            }}
          </p>
        </div>

        <UiCollapsible
          v-for="(item, index) in items"
          v-else
          :key="index"
        >
          <UiCollapsibleTrigger
            as-child
            class="w-full"
          >
            <div class="flex items-start justify-between gap-2 rounded-sm p-2 text-sm cursor-pointer hover:bg-muted">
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
                  $t('translations.missing.field-count', item.node.fields.length, {
                    named: { count: item.node.fields.length },
                  })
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
              :class="item.link ? 'hover:bg-muted hover:text-foreground cursor-pointer' : ''"
            >
              <span v-if="pathLabel(field.path)">{{ pathLabel(field.path) }} — </span>{{ fieldLabel(field) }}
            </component>
          </UiCollapsibleContent>
        </UiCollapsible>
      </div>

      <footer
        v-if="items.some(item => item.node.scope === 'program')"
        class="p-2 border-t"
      >
        <p class="text-xs text-muted-foreground px-1">
          {{ $t('translations.missing.program-hint') }}
        </p>
      </footer>
    </UiPopoverContent>
  </UiPopover>
</template>
