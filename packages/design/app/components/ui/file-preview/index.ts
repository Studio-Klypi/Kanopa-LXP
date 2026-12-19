export { default as FilePreview } from './FilePreview.vue';

export interface FilePreviewFile {
  name: string;
  size: number;
  type?: string;
}
