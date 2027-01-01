import { draggable } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { setCustomNativeDragPreview } from "@atlaskit/pragmatic-drag-and-drop/utils/set-custom-native-drag-preview";
import { preserveOffsetOnSource } from "@atlaskit/pragmatic-drag-and-drop/utils/preserve-offset-on-source";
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
 * threshold, the element leaves the flow and follows the cursor. The floating
 * preview is a clone of the element itself (positioned to keep it under the
 * same spot you grabbed) rather than the browser's automatic snapshot —
 * on anything with an overflow-hidden/rounded/absolutely-positioned child
 * (an image thumbnail, a handle badge), that automatic snapshot renders as a
 * glitchy duplicate instead of a clean drag affordance. `isDragging` is still
 * left for the consumer's own CSS to style the source element left behind
 * (e.g. dimming it).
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
      onGenerateDragPreview: ({ nativeSetDragImage, location }) => {
        const rect = element.getBoundingClientRect();
        setCustomNativeDragPreview({
          nativeSetDragImage,
          getOffset: preserveOffsetOnSource({
            element,
            input: location.initial.input,
          }),
          render: ({ container }) => {
            const clone = element.cloneNode(true) as HTMLElement;
            clone.style.width = `${rect.width}px`;
            clone.style.height = `${rect.height}px`;
            container.appendChild(clone);
            return () => clone.remove();
          },
        });
      },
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
