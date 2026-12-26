import { draggable } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { ref, watchEffect, type Ref } from "vue";

export interface UseDraggableOptions<T> {
  /** Payload carried by the drag — read back on drop via `DragDropResult.item`. */
  item: () => T;
  /** Only drop targets registered with the same `groupId` will accept this. */
  groupId: string;
  /** Where this draggable currently lives — surfaced as `DragDropResult.from`
   * by whichever `useDropContainer` the drop eventually lands on. */
  source: () => { containerId: string; index: number };
  disabled?: Ref<boolean>;
  /** Grab point restricted to this element instead of the whole draggable. */
  dragHandle?: Ref<HTMLElement | null>;
}

/**
 * Makes an element draggable. On pointer-down past the browser's native drag
 * threshold, the element leaves the flow and follows the cursor — the
 * dragged visual itself (ghost/preview) is left entirely to the consumer's
 * own markup and CSS, this composable only tracks intent.
 */
export function useDraggable<T>(
  el: Ref<HTMLElement | null>,
  options: UseDraggableOptions<T>,
) {
  const isDragging = ref(false);

  watchEffect((onCleanup) => {
    const element = el.value;
    if (!element || options.disabled?.value) return;

    const stop = draggable({
      element,
      dragHandle: options.dragHandle?.value ?? undefined,
      getInitialData: () => ({
        groupId: options.groupId,
        source: options.source(),
        item: options.item(),
      }),
      onDragStart: () => {
        isDragging.value = true;
      },
      onDrop: () => {
        isDragging.value = false;
      },
    });

    onCleanup(stop);
  });

  return { isDragging };
}
