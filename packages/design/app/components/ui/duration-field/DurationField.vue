<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { computed } from 'vue';
import { cn } from '~/lib/utils';

const props = withDefaults(
  defineProps<{
    modelValue?: number | null;
    min?: number;
    class?: HTMLAttributes['class'];
  }>(),
  { min: 0 },
);
const emit = defineEmits<{
  'update:modelValue': [number];
}>();

const total = computed(() => Math.max(props.min, props.modelValue ?? 0));

const display = computed(() => {
  const minutes = Math.floor(total.value / 60);
  const seconds = total.value % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
});

// the mm:ss digits read as one flat number, e.g. 1:23 -> 123
function toDigits(seconds: number): number {
  return Math.floor(seconds / 60) * 100 + (seconds % 60);
}

function fromDigits(digits: number): number {
  return Math.floor(digits / 100) * 60 + (digits % 100);
}

function isFullySelected(input: HTMLInputElement): boolean {
  return input.selectionStart === 0 && input.selectionEnd === input.value.length;
}

function apply(digits: number) {
  emit('update:modelValue', Math.max(props.min, fromDigits(digits)));
}

function onKeydown(event: KeyboardEvent) {
  const input = event.target as HTMLInputElement;

  if (/^[0-9]$/.test(event.key)) {
    event.preventDefault();
    const base = isFullySelected(input) ? 0 : toDigits(total.value);
    apply(base * 10 + Number(event.key));
    return;
  }

  if (event.key === 'Backspace' || event.key === 'Delete') {
    event.preventDefault();
    apply(isFullySelected(input) ? 0 : Math.floor(toDigits(total.value) / 10));
    return;
  }

  if (
    !['Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)
    && !event.metaKey
    && !event.ctrlKey
  ) {
    event.preventDefault();
  }
}

function onPaste(event: ClipboardEvent) {
  event.preventDefault();
  const digits = event.clipboardData?.getData('text').replace(/\D/g, '') ?? '';
  if (digits) apply(Number(digits));
}

function onFocus(event: FocusEvent) {
  (event.target as HTMLInputElement).select();
}
</script>

<template>
  <UiInput
    :model-value="display"
    inputmode="numeric"
    :class="cn('w-16 text-center', props.class)"
    @keydown="onKeydown"
    @paste="onPaste"
    @focus="onFocus"
  />
</template>
