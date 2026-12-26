<script setup lang="ts">
import type { UnlockCondition } from '@kanopa/types';
import { UnlockConditionType } from '@kanopa/types';
import { CheckCheck, X } from '@lucide/vue';
import { wouldCreateCycle } from '~/utils/condition-graph';

const props = defineProps<{
  condition?: UnlockCondition;
  stageId: string;
  contentId?: string;
}>();
const emit = defineEmits<{
  created: [];
  cancel: [];
}>();

const store = useProgram();
const { program, lang, loading } = storeToRefs(store);

const targetNode = computed(() =>
  props.contentId ? `content:${props.contentId}` : `stage:${props.stageId}`,
);

/** Required-side nodes already used by other completion conditions on this
 * same target, so the same prerequisite can't be picked twice. Excludes the
 * card's own condition (if any) so its current selection stays pickable. */
const usedRequiredNodes = computed(() => {
  const conditions = program.value?.draftVersion.conditions ?? [];
  return new Set(
    conditions
      .filter(c => c.type === UnlockConditionType.Completion)
      .filter(
        c =>
          (c.content ? `content:${c.content.id}` : `stage:${c.stage!.id}`)
          === targetNode.value,
      )
      .filter(c => !props.condition || c.id !== props.condition.id)
      .map(c =>
        c.requiredContent
          ? `content:${c.requiredContent.id}`
          : `stage:${c.requiredStage!.id}`,
      ),
  );
});

const options = computed(() => {
  const stages = program.value?.draftVersion.stages ?? [];
  const conditions = program.value?.draftVersion.conditions ?? [];

  const stageOptions = stages
    .filter(s => `stage:${s.id}` !== targetNode.value)
    .filter(s => !usedRequiredNodes.value.has(`stage:${s.id}`))
    .filter(
      s => !wouldCreateCycle(conditions, targetNode.value, `stage:${s.id}`),
    )
    .map(s => ({ value: `stage:${s.id}`, label: s.title[lang.value] }));

  const contentGroups = stages
    .map(s => ({
      stageId: s.id,
      label: s.title[lang.value],
      items: s.contents
        .filter(c => `content:${c.id}` !== targetNode.value)
        .filter(c => !usedRequiredNodes.value.has(`content:${c.id}`))
        .filter(
          c => !wouldCreateCycle(conditions, targetNode.value, `content:${c.id}`),
        )
        .map(c => ({ value: `content:${c.id}`, label: c.title[lang.value] })),
    }))
    .filter(group => group.items.length > 0);

  return { stageOptions, contentGroups };
});

const selected = computed(() => {
  if (!props.condition) return undefined;
  return props.condition.requiredContent
    ? `content:${props.condition.requiredContent.id}`
    : `stage:${props.condition.requiredStage!.id}`;
});

async function handleSelect(value: string) {
  const [kind, id] = value.split(':');
  const payload
    = kind === 'content' ? { requiredContentId: id } : { requiredStageId: id };

  if (!props.condition) {
    const created = await store.createCondition(
      { stageId: props.stageId, contentId: props.contentId },
      { type: UnlockConditionType.Completion, ...payload },
    );
    if (created) emit('created');
    return;
  }

  await store.updateCondition(
    { stageId: props.stageId, contentId: props.contentId },
    props.condition.id,
    payload,
  );
}

function handleRemove() {
  if (!props.condition) {
    emit('cancel');
    return;
  }
  store.deleteCondition(
    { stageId: props.stageId, contentId: props.contentId },
    props.condition.id,
  );
}
</script>

<template>
  <UiCard class="py-4 gap-3">
    <UiCardHeader class="px-4 flex flex-row items-center gap-2 space-y-0">
      <CheckCheck class="size-4" />
      <UiCardTitle class="flex-1 text-sm font-medium">
        {{ $t("common.conditions.completion.title") }}
      </UiCardTitle>
      <UiButton
        variant="ghost"
        size="icon-xs"
        :disabled="
          condition ? loading.delete.condition.includes(condition.id) : false
        "
        @click="handleRemove"
      >
        <X />
      </UiButton>
    </UiCardHeader>

    <UiCardContent class="px-4 flex flex-col gap-2">
      <UiLabel>{{ $t("program.conditions.completion.label") }}</UiLabel>
      <UiSelect
        :model-value="selected"
        @update:model-value="(v) => handleSelect(v as string)"
      >
        <UiSelectTrigger>
          <UiSelectValue
            :placeholder="$t('program.conditions.completion.placeholder')"
          />
        </UiSelectTrigger>
        <UiSelectContent>
          <UiSelectGroup v-if="options.stageOptions.length">
            <UiSelectLabel>
              {{
                $t("program.conditions.completion.group-stages")
              }}
            </UiSelectLabel>
            <UiSelectItem
              v-for="option in options.stageOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </UiSelectItem>
          </UiSelectGroup>
          <UiSelectSeparator
            v-if="options.stageOptions.length && options.contentGroups.length"
          />

          <UiSelectGroup
            v-for="group in options.contentGroups"
            :key="group.stageId"
          >
            <UiSelectLabel>{{ group.label }}</UiSelectLabel>
            <UiSelectItem
              v-for="option in group.items"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </UiSelectItem>
          </UiSelectGroup>
        </UiSelectContent>
      </UiSelect>
    </UiCardContent>
  </UiCard>
</template>
