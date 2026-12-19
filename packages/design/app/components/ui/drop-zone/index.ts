export { default as DropZone } from './DropZone.vue';

export interface DropZoneFile {
  file: File;
  previewUrl?: string;
  name: string;
  size: number;
  formattedSize: string;
  extension: string;
}
