<script setup lang="ts">
import { GripVertical, Trash } from '@lucide/vue';
import {
  type Nullable,
  type Section,
  type SectionCarousel,
  type SectionLink,
  type SectionText,
  type SectionTimeline,
  SectionType,
  type SectionVideo,
} from '@kanopa/types';
import TextConfig from '~/components/program/sections/config/TextConfig.vue';
import VideoConfig from '~/components/program/sections/config/VideoConfig.vue';
import CarouselConfig from '~/components/program/sections/config/CarouselConfig.vue';
import TimelineConfig from '~/components/program/sections/config/TimelineConfig.vue';
import LinkConfig from '~/components/program/sections/config/LinkConfig.vue';

const props = defineProps<{
  stageId: string;
  contentId: string;
  section: Section;
}>();

const { lang } = storeToRefs(useProgram());
const item = computed(() =>
  useFlattenSections().find(i => i.type === props.section.type)!,
);

const config = computed(() => {
  const config = props.section.config;

  switch (props.section.type) {
    case SectionType.Text:
      return {
        component: TextConfig,
        config: config as Nullable<SectionText>,
      };
    case SectionType.Video:
      return {
        component: VideoConfig,
        config: config as Nullable<SectionVideo>,
      };
    case SectionType.Carousel:
      return {
        component: CarouselConfig,
        config: config as Nullable<SectionCarousel>,
      };
    case SectionType.Timeline:
      return {
        component: TimelineConfig,
        config: config as Nullable<SectionTimeline>,
      };

    case SectionType.Link:
      return {
        component: LinkConfig,
        config: config as Nullable<SectionLink>,
      };

    default:
      return null;
  }
});
</script>

<template>
  <UiCollapsible
    v-slot="{ open }"
    default-open
  >
    <UiCard class="p-0 gap-0">
      <UiCollapsibleTrigger as-child>
        <UiCardHeader
          class="p-4! flex flex-row items-center gap-2 cursor-pointer"
          :class="{ 'bg-muted/50 border-b': open }"
        >
          <GripVertical class="size-3.5 text-muted-foreground shrink-0" />

          <div
            class="aspect-square size-7 grid place-items-center [&>svg]:size-3.5 [&>svg]:text-primary bg-primary/20 rounded-md"
          >
            <component :is="item.icon" />
          </div>

          <UiCardTitle class="flex-1">
            {{ section.title?.[lang] || $t(`sections.${section.type}`) }}
          </UiCardTitle>

          <UiTooltip>
            <UiTooltipTrigger as-child>
              <UiButton
                variant="softDestructive"
                size="icon-sm"
                @click.stop.prevent
              >
                <Trash />
              </UiButton>
            </UiTooltipTrigger>
            <UiTooltipContent>
              <p>{{ $t("common.buttons.delete.section") }}</p>
            </UiTooltipContent>
          </UiTooltip>
        </UiCardHeader>
      </UiCollapsibleTrigger>

      <UiCollapsibleContent>
        <UiCardContent
          class="p-4"
          :class="{ 'pt-0': !open }"
        >
          <template v-if="config">
            <component
              :is="config.component"
              :stage-id="stageId"
              :content-id="contentId"
              :section-id="section.id"
              :config="config.config"
            />
          </template>
        </UiCardContent>
      </UiCollapsibleContent>
    </UiCard>
  </UiCollapsible>
</template>
