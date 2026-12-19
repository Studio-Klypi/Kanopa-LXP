<script setup lang="ts">
import type { CropperResult } from 'vue-advanced-cropper';
import useStepper from '~/composables/useStepper';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Cropper } from 'vue-advanced-cropper';
import { computed, ref, watch } from 'vue';
import { cn } from '~/lib/utils';
import 'vue-advanced-cropper/dist/style.css';

const props = withDefaults(defineProps<{
  ratio?: number;
  trigger?: boolean;
  disabled?: boolean;
}>(), {
  trigger: false,
  disabled: false,
});

const emits = defineEmits<{
  (e: 'cropped', payload: File[]): void;
}>();

const modelValue = defineModel<File[]>('modelValue', { default: () => [] });
const open = defineModel<boolean>('open', { default: false });

const cropperRef = ref<InstanceType<typeof Cropper>>();
const queue = ref<File[]>([]);
const results = ref<File[]>([]);
const stepper = ref<ReturnType<typeof useStepper<File>>>();

watch(open, (isOpen) => {
  if (!isOpen) return;
  queue.value = [...modelValue.value];
  results.value = [];
  stepper.value = useStepper<File>(queue.value);
});

const currentImageUrl = ref<string>();

watch(() => stepper.value?.currentStep.value, (file, _oldFile, onCleanup) => {
  if (!file) {
    currentImageUrl.value = undefined;
    return;
  }
  const url = URL.createObjectURL(file);
  currentImageUrl.value = url;
  onCleanup(() => URL.revokeObjectURL(url));
}, { immediate: true });

const stencilProps = computed(() => ({ aspectRatio: props.ratio }));

function canvasToFile(canvas: HTMLCanvasElement, original: File): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to export cropped canvas'));
        return;
      }
      resolve(new File([blob], original.name, { type: original.type }));
    }, original.type);
  });
}

async function captureCurrentStep() {
  if (!stepper.value) return;

  const result = cropperRef.value?.getResult() as CropperResult | undefined;
  if (!result?.canvas) return;

  const original = stepper.value.currentStep.value;
  const file = await canvasToFile(result.canvas, original);
  results.value[stepper.value.currentStepIndex.value - 1] = file;
}

async function handleNext() {
  await captureCurrentStep();
  stepper.value?.next();
}

async function handleValidate() {
  await captureCurrentStep();
  modelValue.value = [...results.value];
  emits('cropped', [...results.value]);
  open.value = false;
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger
      v-if="trigger"
      as-child
      :disabled="disabled"
    >
      <slot />
    </DialogTrigger>

    <DialogContent>
      <DialogHeader>
        <DialogTitle>{{ $t('common.crop-dialog.title') }}</DialogTitle>
      </DialogHeader>

      <template v-if="stepper">
        <p class="text-muted-foreground text-sm">
          {{ $t('common.crop-dialog.step', { current: stepper.currentStepIndex.value, total: queue.length }) }}
        </p>

        <ClientOnly>
          <Cropper
            v-if="currentImageUrl"
            ref="cropperRef"
            :key="stepper.currentStepIndex.value"
            :src="currentImageUrl"
            :stencil-props="stencilProps"
            :class="cn('max-h-[60vh] w-full')"
          />
        </ClientOnly>
      </template>

      <DialogFooter>
        <Button
          v-if="stepper?.canGoPrev.value"
          variant="outline"
          @click="stepper?.prev()"
        >
          {{ $t('common.buttons.previous') }}
        </Button>
        <Button
          v-if="stepper?.canGoNext.value"
          @click="handleNext"
        >
          {{ $t('common.buttons.next') }}
        </Button>
        <Button
          v-else
          @click="handleValidate"
        >
          {{ $t('common.buttons.validate') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
