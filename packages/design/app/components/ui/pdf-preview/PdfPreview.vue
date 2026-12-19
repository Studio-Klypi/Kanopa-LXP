<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { ChevronLeft, ChevronRight, Download, FileX, Printer, ZoomIn, ZoomOut } from '@lucide/vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import usePdfDocument from '~/composables/usePdfDocument';
import { cn } from '~/lib/utils';

const props = withDefaults(defineProps<{
  canDownload?: boolean;
  canZoom?: boolean;
  document?: File | Blob;
  documentSrc?: string;
}>(), {
  canDownload: true,
  canZoom: true,
});

const BASE_SCALE = 1.5;
const ZOOM_STEP = 0.25;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.5;

const containerRef = ref<HTMLElement>();
const pageCanvases = ref<(HTMLCanvasElement | null)[]>([]);
const numPages = ref(0);
const currentPage = ref(1);
const zoomFactor = ref(1);
const printFrameRef = ref<HTMLIFrameElement>();
const printSrc = ref<string>();

const resolvedSource = computed<File | Blob | string | undefined>(() => props.document ?? props.documentSrc);

const fileName = computed(() => {
  if (props.document instanceof File) return props.document.name;
  return props.documentSrc?.split('/').pop() || 'document.pdf';
});

const downloadHref = ref<string>();

watch(() => props.document, (file, _oldFile, onCleanup) => {
  if (!file) {
    downloadHref.value = undefined;
    return;
  }
  const url = URL.createObjectURL(file);
  downloadHref.value = url;
  onCleanup(() => URL.revokeObjectURL(url));
}, { immediate: true });

let observer: IntersectionObserver | undefined;

function setupObserver() {
  observer?.disconnect();
  observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    const index = pageCanvases.value.indexOf(visible.target as HTMLCanvasElement);
    if (index !== -1) currentPage.value = index + 1;
  }, { root: containerRef.value, threshold: 0.5 });

  for (const canvas of pageCanvases.value) {
    if (canvas) observer.observe(canvas);
  }
}

async function renderDocument() {
  numPages.value = 0;
  if (!resolvedSource.value) return;

  const { load, renderPageToCanvas } = usePdfDocument();
  const doc = await load(resolvedSource.value);

  numPages.value = doc.numPages;
  currentPage.value = 1;
  pageCanvases.value = Array.from({ length: doc.numPages }, () => null);
  await nextTick();

  for (let page = 1; page <= doc.numPages; page++) {
    const canvas = pageCanvases.value[page - 1];
    if (canvas) await renderPageToCanvas(doc, page, canvas, BASE_SCALE);
  }

  setupObserver();
}

onMounted(() => {
  watch(resolvedSource, renderDocument, { immediate: true });
});

onBeforeUnmount(() => {
  observer?.disconnect();
});

function goToPage(page: number) {
  pageCanvases.value[page - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function prevPage() {
  if (currentPage.value > 1) goToPage(currentPage.value - 1);
}

function nextPage() {
  if (currentPage.value < numPages.value) goToPage(currentPage.value + 1);
}

function zoomIn() {
  zoomFactor.value = Math.min(ZOOM_MAX, zoomFactor.value + ZOOM_STEP);
}

function zoomOut() {
  zoomFactor.value = Math.max(ZOOM_MIN, zoomFactor.value - ZOOM_STEP);
}

function downloadDocument() {
  const href = downloadHref.value ?? props.documentSrc;
  if (!href) return;
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = fileName.value;
  anchor.click();
}

function printDocument() {
  printSrc.value = downloadHref.value ?? props.documentSrc;
}

function onPrintFrameLoad() {
  printFrameRef.value?.contentWindow?.print();
}
</script>

<template>
  <Empty v-if="!resolvedSource">
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <FileX />
      </EmptyMedia>
      <EmptyTitle>{{ $t('common.pdf-preview.empty.title') }}</EmptyTitle>
      <EmptyDescription>{{ $t('common.pdf-preview.empty.description') }}</EmptyDescription>
    </EmptyHeader>
  </Empty>

  <div
    v-else
    data-slot="pdf-preview"
    class="flex flex-col gap-2"
  >
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          :disabled="currentPage <= 1"
          @click="prevPage"
        >
          <ChevronLeft />
        </Button>
        <span class="text-muted-foreground px-1 text-sm">
          {{ $t('common.pdf-preview.toolbar.page', { current: currentPage, total: numPages }) }}
        </span>
        <Button
          variant="outline"
          size="icon"
          :disabled="currentPage >= numPages"
          @click="nextPage"
        >
          <ChevronRight />
        </Button>
      </div>

      <div class="flex items-center gap-1">
        <template v-if="canZoom">
          <Button
            variant="outline"
            size="icon"
            :title="$t('common.pdf-preview.toolbar.zoom-out')"
            @click="zoomOut"
          >
            <ZoomOut />
          </Button>
          <Button
            variant="outline"
            size="icon"
            :title="$t('common.pdf-preview.toolbar.zoom-in')"
            @click="zoomIn"
          >
            <ZoomIn />
          </Button>
        </template>
        <template v-if="canDownload">
          <Button
            variant="outline"
            size="icon"
            :title="$t('common.buttons.download')"
            @click="downloadDocument"
          >
            <Download />
          </Button>
          <Button
            variant="outline"
            size="icon"
            :title="$t('common.pdf-preview.toolbar.print')"
            @click="printDocument"
          >
            <Printer />
          </Button>
        </template>
      </div>
    </div>

    <div
      ref="containerRef"
      class="flex max-h-[80vh] flex-col items-center gap-4 overflow-y-auto"
    >
      <div
        :class="cn('flex flex-col items-center gap-4')"
        :style="{ transform: `scale(${zoomFactor})`, transformOrigin: 'top center' }"
      >
        <canvas
          v-for="page in numPages"
          :key="page"
          :ref="(el) => { pageCanvases[page - 1] = el as HTMLCanvasElement | null }"
          class="shadow-sm"
        />
      </div>
    </div>

    <iframe
      v-if="printSrc"
      ref="printFrameRef"
      :src="printSrc"
      class="hidden"
      @load="onPrintFrameLoad"
    />
  </div>
</template>
