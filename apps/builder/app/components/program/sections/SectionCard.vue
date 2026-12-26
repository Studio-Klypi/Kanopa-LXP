<script setup lang="ts">
import { GripVertical } from '@lucide/vue';
import { type Section, SectionType } from '@kanopa/types';
import { useDraggable } from '@kanopa/dnd';
import TextConfig from '~/components/program/sections/config/TextConfig.vue';
import ImageConfig from '~/components/program/sections/config/ImageConfig.vue';
import FileConfig from '~/components/program/sections/config/FileConfig.vue';
import VideoConfig from '~/components/program/sections/config/VideoConfig.vue';
import CarouselConfig from '~/components/program/sections/config/CarouselConfig.vue';
import TimelineConfig from '~/components/program/sections/config/TimelineConfig.vue';
import LinkConfig from '~/components/program/sections/config/LinkConfig.vue';
import UploadConfig from '~/components/program/sections/config/UploadConfig.vue';
import TaskListConfig from '~/components/program/sections/config/TaskListConfig.vue';
import QuizConfig from '~/components/program/sections/config/QuizConfig.vue';
import FormConfig from '~/components/program/sections/config/FormConfig.vue';

const props = defineProps<{
  open: boolean;
  stageId: string;
  contentId: string;
  section: Section;
  index: number;
  groupId: string;
  showPlaceholderBefore: boolean;
}>();
defineEmits<{
  'update:open': [boolean];
}>();

const { lang } = storeToRefs(useProgram());
const item = computed(() =>
  useFlattenSections().find(i => i.type === props.section.type)!,
);

const itemEl = ref<HTMLElement | null>(null);
const handleEl = ref<HTMLElement | null>(null);

const { isDragging } = useDraggable<Section>(itemEl, {
  groupId: props.groupId,
  item: () => props.section,
  source: () => ({ containerId: props.contentId, index: props.index }),
  dragHandle: handleEl,
});
</script>

<template>
  <div
    ref="itemEl"
    :class="{ 'opacity-40': isDragging }"
  >
    <div
      v-if="showPlaceholderBefore"
      data-dnd-ignore="true"
      class="h-0.5 rounded-full bg-primary mb-2"
    />

    <UiCollapsible
      :open="open"
      @update:open="$emit('update:open', $event)"
    >
      <UiCard class="p-0 gap-0">
        <UiCollapsibleTrigger as-child>
          <UiCardHeader
            class="p-4! flex flex-row items-center gap-2 cursor-pointer"
            :class="{ 'bg-muted/50 border-b': open }"
          >
            <span
              ref="handleEl"
              class="shrink-0 cursor-grab"
              @click.stop
            >
              <GripVertical class="size-3.5 text-muted-foreground" />
            </span>

            <div
              class="aspect-square size-7 grid place-items-center [&>svg]:size-3.5 [&>svg]:text-primary bg-primary/20 rounded-md"
            >
              <component :is="item.icon" />
            </div>

            <UiCardTitle class="flex-1">
              {{ section.title?.[lang] || $t(`sections.${section.type}`) }}
            </UiCardTitle>
          </UiCardHeader>
        </UiCollapsibleTrigger>

        <UiCollapsibleContent>
          <UiCardContent
            class="p-4"
            :class="{ 'pt-0': !open }"
          >
            <TextConfig
              v-if="section.type === SectionType.Text"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <ImageConfig
              v-else-if="section.type === SectionType.Image"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <FileConfig
              v-else-if="section.type === SectionType.File"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <VideoConfig
              v-else-if="section.type === SectionType.Video"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <CarouselConfig
              v-else-if="section.type === SectionType.Carousel"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <TimelineConfig
              v-else-if="section.type === SectionType.Timeline"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <LinkConfig
              v-else-if="section.type === SectionType.Link"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <UploadConfig
              v-else-if="section.type === SectionType.Upload"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <TaskListConfig
              v-else-if="section.type === SectionType.TaskList"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <QuizConfig
              v-else-if="section.type === SectionType.Quiz"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
            <FormConfig
              v-else-if="section.type === SectionType.Form"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="section.config"
            />
          </UiCardContent>
        </UiCollapsibleContent>
      </UiCard>
    </UiCollapsible>
  </div>
</template>
