import type { PDFDocumentProxy } from 'pdfjs-dist';

let pdfjsLibPromise: Promise<typeof import('pdfjs-dist')> | undefined;

async function getPdfJs() {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = import('pdfjs-dist').then(async (lib) => {
      const workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      lib.GlobalWorkerOptions.workerSrc = workerSrc;
      return lib;
    });
  }
  return pdfjsLibPromise;
}

export default function usePdfDocument() {
  async function load(source: File | Blob | string): Promise<PDFDocumentProxy> {
    const pdfjsLib = await getPdfJs();
    const src = typeof source === 'string'
      ? { url: source }
      : { data: await source.arrayBuffer() };
    return pdfjsLib.getDocument(src).promise;
  }

  async function renderPageToCanvas(doc: PDFDocumentProxy, pageNumber: number, canvas: HTMLCanvasElement, scale: number) {
    const page = await doc.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvasContext = canvas.getContext('2d')!;
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext, viewport }).promise;
  }

  async function renderPageToDataUrl(source: File | Blob | string, pageNumber: number, scale: number = 0.3) {
    const doc = await load(source);
    const canvas = document.createElement('canvas');
    await renderPageToCanvas(doc, pageNumber, canvas, scale);
    return canvas.toDataURL();
  }

  return { load, renderPageToCanvas, renderPageToDataUrl };
}
