<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

defineProps<{
  to: string;
  exact?: boolean;
}>();

const classes: HTMLAttributes['class'] = 'bg-primary/15! text-primary!';
</script>

<template>
  <UiButton
    variant="ghost"
    as-child
  >
    <NuxtLink
      :to
      :exact-active-class="exact ? classes : ''"
      :active-class="exact ? '' : classes"
    >
      <slot>
        {{ to }}
      </slot>
    </NuxtLink>
  </UiButton>
</template>

<style scoped></style>
