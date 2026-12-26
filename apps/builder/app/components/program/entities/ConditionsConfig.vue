<script setup lang="ts">
import { UnlockConditionType } from '@kanopa/types';
import AddConditionDropdown from '~/components/program/entities/AddConditionDropdown.vue';
import RelativeDaysConditionCard from '~/components/program/entities/condition/RelativeDaysConditionCard.vue';
import CompletionConditionCard from '~/components/program/entities/condition/CompletionConditionCard.vue';

const props = defineProps<{
  stageId: string;
  contentId?: string;
}>();

const store = useProgram();
const { program, lang } = storeToRefs(store);

const conditions = computed(() =>
  (program.value?.draftVersion.conditions ?? []).filter(c =>
    props.contentId ? c.content?.id === props.contentId : c.stage?.id === props.stageId,
  ),
);
const relative = computed(
  () => conditions.value.find(c => c.type === UnlockConditionType.RelativeDays) ?? null,
);
const completions = computed(() =>
  conditions.value.filter(c => c.type === UnlockConditionType.Completion),
);

const mode = ref<'free' | 'conditions'>(conditions.value.length ? 'conditions' : 'free');
watch(conditions, (list) => {
  if (!list.length) mode.value = 'free';
});

const drafts = ref<string[]>([]);
function removeDraft(id: string) {
  drafts.value = drafts.value.filter(d => d !== id);
}

const confirmFreeOpen = ref(false);

function handleModeChange(value: string | number) {
  const next = value as 'free' | 'conditions';
  if (next === 'free' && conditions.value.length) {
    confirmFreeOpen.value = true;
    return;
  }
  mode.value = next;
}

async function confirmSwitchToFree() {
  await Promise.all(
    conditions.value.map(c =>
      store.deleteCondition({ stageId: props.stageId, contentId: props.contentId }, c.id),
    ),
  );
  mode.value = 'free';
}

async function handleAdd(type: UnlockConditionType) {
  if (type === UnlockConditionType.RelativeDays) {
    await store.createCondition(
      { stageId: props.stageId, contentId: props.contentId },
      { type, days: 1 },
    );
    return;
  }
  drafts.value.push(`${Date.now()}-${Math.random().toString(36).slice(2)}`);
}

const summary = computed(() => {
  const formatter = new Intl.ListFormat(lang.value, { style: 'long', type: 'conjunction' });
  const parts: string[] = [];
  if (relative.value)
    parts.push(
      $t('program.conditions.summary.relative-days', { days: relative.value.days ?? 0 }),
    );

  const stageCompletions = completions.value.filter(c => c.requiredStage);
  const contentCompletions = completions.value.filter(c => c.requiredContent);
  const totalCompletions = stageCompletions.length + contentCompletions.length;

  if (totalCompletions) {
    const targets: string[] = [];

    if (stageCompletions.length) {
      const titles = stageCompletions.map(c => c.requiredStage!.title[lang.value]);
      targets.push(
        $t('program.conditions.summary.completion-stage-label', stageCompletions.length, {
          named: { titles: formatter.format(titles.map(title => `« ${title} »`)) },
        }),
      );
    }

    if (contentCompletions.length) {
      const titles = contentCompletions.map(c => c.requiredContent!.title[lang.value]);
      targets.push(
        $t('program.conditions.summary.completion-content-label', contentCompletions.length, {
          named: { titles: formatter.format(titles.map(title => `« ${title} »`)) },
        }),
      );
    }

    parts.push(
      $t('program.conditions.summary.completion', totalCompletions, {
        named: { targets: formatter.format(targets) },
      }),
    );
  }

  if (!parts.length) return null;
  return `${$t('program.conditions.summary.prefix')} ${formatter.format(parts)}.`;
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-2">
      <UiLabel>{{ $t('program.conditions.label') }}</UiLabel>
      <UiTabs
        :model-value="mode"
        @update:model-value="handleModeChange"
      >
        <UiTabsList class="w-full *:flex-1">
          <UiTabsTrigger value="free">
            {{ $t('program.conditions.free') }}
          </UiTabsTrigger>
          <UiTabsTrigger value="conditions">
            {{ $t('program.conditions.conditioned') }}
          </UiTabsTrigger>
        </UiTabsList>
      </UiTabs>
    </div>

    <UiConfirmDialog
      v-model:open="confirmFreeOpen"
      @on-confirm="confirmSwitchToFree"
    >
      <template #title>
        {{ $t('program.conditions.free-switch.title') }}
      </template>
      <template #description>
        {{ $t('program.conditions.free-switch.description') }}
      </template>
      <template #action>
        {{ $t('program.conditions.free-switch.confirm') }}
      </template>
    </UiConfirmDialog>

    <template v-if="mode === 'conditions'">
      <UiAlert v-if="summary">
        <UiAlertDescription>{{ summary }}</UiAlertDescription>
      </UiAlert>

      <RelativeDaysConditionCard
        v-if="relative"
        :condition="relative"
        :stage-id="stageId"
        :content-id="contentId"
      />
      <CompletionConditionCard
        v-for="condition in completions"
        :key="condition.id"
        :condition="condition"
        :stage-id="stageId"
        :content-id="contentId"
      />
      <CompletionConditionCard
        v-for="draftId in drafts"
        :key="draftId"
        :stage-id="stageId"
        :content-id="contentId"
        @created="removeDraft(draftId)"
        @cancel="removeDraft(draftId)"
      />

      <AddConditionDropdown
        :has-relative-days="!!relative"
        @add="handleAdd"
      />
    </template>
  </div>
</template>
