export { default as ConfirmDialog } from './ConfirmDialog.vue';

export interface ConfirmDialogProps<TData> {
  data?: TData;
  hideTitle?: boolean;
  hideDescription?: boolean;
  hideCancel?: boolean;
  hideAction?: boolean;
  trigger?: boolean;
}
