<script setup lang="ts">
import { Plus, Search } from '@lucide/vue';

defineProps<{
  stageId: string;
  contentId: string;
}>();

const sections = useSections();

const open = defineModel<boolean>('open', { default: false });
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

      <div class="relative">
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
            class="justify-start pl-0.75"
          >
            <component :is="type.icon" />
            {{ $t(`sections.${group.key}.${type.type}`) }}
          </UiButton>
        </article>
      </main>
    </UiDialogContent>
  </UiDialog>
</template>
