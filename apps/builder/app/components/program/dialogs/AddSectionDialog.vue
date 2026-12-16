<script setup lang="ts">
import { Plus, Search } from '@lucide/vue';
import type { SectionType } from '@kanopa/types';

const props = defineProps<{
  stageId: string;
  contentId: string;
}>();

const sections = useSections();

const open = defineModel<boolean>('open', { default: false });

const store = useProgram();

async function createSection(type: SectionType) {
  open.value = !(await store.createSection(
    props.stageId,
    props.contentId,
    type,
  ));
}
</script>

<template>
  <UiDialog v-model:open="open">
    <UiDialogTrigger as-child>
      <slot>
        <UiButton variant="dashed">
          <Plus />
          {{ $t("common.buttons.add.section") }}
        </UiButton>
      </slot>
    </UiDialogTrigger>

    <UiDialogContent class="@container/dialog max-w-3xl!">
      <UiDialogHeader>
        <UiDialogTitle>
          {{ $t("program.content.new-section.title") }}
        </UiDialogTitle>
      </UiDialogHeader>

      <div
        v-if="false"
        class="relative"
      >
        <UiInput
          :placeholder="$t('common.fields.search.placeholder')"
          class="peer pl-9"
        />
        <Search
          class="size-4 absolute top-2.5 left-2.5 text-muted-foreground pointer-events-none peer-disabled:opacity-50"
        />
      </div>

      <main
        class="columns-1 @lg/dialog:columns-2 @xl/dialog:columns-3 *:break-inside-avoid gap-4 space-y-4"
      >
        <article
          v-for="group in sections"
          :key="group.key"
          class="flex flex-col gap-2"
        >
          <p class="text-sm font-medium text-muted-foreground">
            {{ $t(`sections.${group.key}.label`) }}
          </p>
          <UiButton
            v-for="type in group.children"
            :key="type.type"
            variant="outline"
            class="justify-start pl-0.75!"
            :disabled="type.disabled"
            @click="() => createSection(type.type)"
          >
            <div
              class="grid place-items-center size-7 bg-primary/15 text-primary rounded-sm"
            >
              <component :is="type.icon" />
            </div>
            {{ $t(`sections.${type.type}`) }}
            <UiBadge
              v-if="type.disabled"
              class="ml-auto"
              variant="secondary"
            >
              WIP
            </UiBadge>
          </UiButton>
        </article>
      </main>
    </UiDialogContent>
  </UiDialog>
</template>
