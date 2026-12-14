<script setup lang="ts">
import { ChevronDown, ChevronUp, GripVertical, Plus } from '@lucide/vue';
import type { Stage } from '@kanopa/types';
import AddContentDialog from '~/components/program/dialogs/AddContentDialog.vue';

defineProps<{
  stage: Stage;
}>();

const { lang } = storeToRefs(useProgram());
</script>

<template>
  <UiCollapsible
    v-slot="{ open }"
    default-open
  >
    <NuxtLink
      :to="useProgramLink(`/stages/${stage.id}`).value"
      class="flex items-center gap-2"
    >
      <GripVertical class="size-3.5 text-muted-foreground shrink-0" />
      <div class="flex-1 overflow-hidden">
        <p class="text-sm flex-1 truncate">
          {{ stage.title[lang] || "??" }}
        </p>
        <p class="text-xs text-muted-foreground leading-none">Libre</p>
      </div>
      <UiCollapsibleTrigger
        class="[&>svg]:size-4 [&>svg]:text-muted-foreground"
        @click.prevent.stop
      >
        <ChevronUp v-if="open" />
        <ChevronDown v-else />
      </UiCollapsibleTrigger>
    </NuxtLink>

    <UiCollapsibleContent class="flex flex-col gap-0.5 pt-2">
      <UiButton
        v-for="content in stage.contents"
        :key="content.id"
        variant="ghost"
        size="sm"
        class="justify-start pl-5.5"
        as-child
      >
        <NuxtLink
          :to="
            useProgramLink(`/stages/${stage.id}/contents/${content.id}`).value
          "
          active-class="bg-primary/15 text-primary"
        >
          {{ content.title[lang] || "??" }}
        </NuxtLink>
      </UiButton>

      <AddContentDialog :stage-id="stage.id">
        <UiButton
          variant="link"
          size="sm"
          class="justify-start pl-5.5!"
        >
          <Plus />
          {{ $t("common.buttons.add.content") }}
        </UiButton>
      </AddContentDialog>
    </UiCollapsibleContent>
  </UiCollapsible>
</template>
