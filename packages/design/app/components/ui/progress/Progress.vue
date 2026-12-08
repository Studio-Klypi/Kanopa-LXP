<script setup lang="ts">
import type { ProgressRootProps } from 'reka-ui';
import { ProgressIndicator, ProgressRoot } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { computed } from 'vue';
import { reactiveOmit } from '@vueuse/core';
import { cn } from 'cn';

const props = withDefaults(
  defineProps<
    ProgressRootProps & {
      class?: HTMLAttributes['class'];
      variant?: 'linear' | 'circular';
      strokeWidth?: number;
    }
  >(),
  {
    modelValue: 0,
    variant: 'linear',
    strokeWidth: 10,
  },
);

const delegatedProps = reactiveOmit(props, 'class', 'variant', 'strokeWidth');

const radius = computed(() => 50 - props.strokeWidth / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);
const percentage = computed(
  () => ((props.modelValue ?? 0) / (props.max ?? 100)) * 100,
);
const dashOffset = computed(
  () => circumference.value * (1 - percentage.value / 100),
);
</script>

<template>
  <ProgressRoot
    v-if="variant === 'circular'"
    data-slot="progress"
    v-bind="delegatedProps"
    :class="cn('relative inline-flex size-10 shrink-0', props.class)"
  >
    <svg
      viewBox="0 0 100 100"
      class="size-full -rotate-90"
    >
      <circle
        cx="50"
        cy="50"
        :r="radius"
        fill="none"
        :stroke-width="strokeWidth"
        class="stroke-primary/20"
      />
      <circle
        data-slot="progress-indicator"
        cx="50"
        cy="50"
        :r="radius"
        fill="none"
        :stroke-width="strokeWidth"
        stroke-linecap="round"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
        class="stroke-primary transition-all"
      />
    </svg>
  </ProgressRoot>
  <ProgressRoot
    v-else
    data-slot="progress"
    v-bind="delegatedProps"
    :class="
      cn(
        'bg-primary/20 relative h-2 w-full overflow-hidden rounded-full',
        props.class,
      )
    "
  >
    <ProgressIndicator
      data-slot="progress-indicator"
      class="bg-primary h-full w-full flex-1 transition-all rounded-full"
      :style="`transform: translateX(-${100 - (props.modelValue ?? 0)}%);`"
    />
  </ProgressRoot>
</template>
