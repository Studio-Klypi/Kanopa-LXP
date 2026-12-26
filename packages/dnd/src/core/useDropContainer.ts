import {
  dropTargetForElements,
  monitorForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { ref, watchEffect, type Ref } from "vue";
import type { Axis, DragDropResult } from "../types.js";

export interface UseDropContainerOptions<T = unknown> {
  groupId: string;
  containerId: string;
  axis?: Axis;
  onDrop: (result: DragDropResult<T>) => void;
}

interface DraggedPayload<T> {
  source: { containerId: string; index: number };
  item: T;
}

/** Direct children the consumer marks with `data-dnd-ignore` (placeholders,
 * "add new" buttons, spacers...) never count towards index math — only
 * actual draggable items do. */
function childElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.dataset.dndIgnore !== "true",
  );
}

/** Compares a point against the midpoints of the container's current
 * children to find where it would land — this is what drives the live
 * placeholder position, and it's recomputed on every `onDrag` tick. */
function indexForPoint(
  container: HTMLElement,
  axis: Axis,
  x: number,
  y: number,
): number {
  const children = childElements(container);
  for (let i = 0; i < children.length; i++) {
    const rect = children[i]!.getBoundingClientRect();
    const mid
      = axis === "horizontal" ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
    const pos = axis === "horizontal" ? x : y;
    if (pos < mid) return i;
  }
  return children.length;
}

/**
 * Registers an element as a drop target. Exposes a live `insertionIndex` so
 * the template can render a placeholder at the right spot while hovering —
 * this composable never reorders anything itself, it only measures and
 * reports via `onDrop`. Pairs with `useDraggable`, whose `source()` supplies
 * the `{ containerId, index }` this reads back as `DragDropResult.from`.
 */
export function useDropContainer<T = unknown>(
  el: Ref<HTMLElement | null>,
  options: UseDropContainerOptions<T>,
) {
  const isOver = ref(false);
  const insertionIndex = ref<number | null>(null);
  const axis = options.axis ?? "vertical";

  watchEffect((onCleanup) => {
    const element = el.value;
    if (!element) return;

    const stop = dropTargetForElements({
      element,
      getData: () => ({
        groupId: options.groupId,
        containerId: options.containerId,
      }),
      canDrop: ({ source }) => source.data.groupId === options.groupId,
      onDragEnter: ({ location }) => {
        isOver.value = true;
        const { clientX, clientY } = location.current.input;
        insertionIndex.value = indexForPoint(element, axis, clientX, clientY);
      },
      onDrag: ({ location }) => {
        const { clientX, clientY } = location.current.input;
        insertionIndex.value = indexForPoint(element, axis, clientX, clientY);
      },
      onDragLeave: () => {
        isOver.value = false;
        insertionIndex.value = null;
      },
    });

    onCleanup(stop);
  });

  watchEffect((onCleanup) => {
    const stop = monitorForElements({
      canMonitor: ({ source }) => source.data.groupId === options.groupId,
      // Reads `insertionIndex` before clearing it — the adapter dispatches
      // to `dropTargetForElements` before `monitorForElements`, so clearing
      // it over there would race this read and always report index 0.
      onDrop: ({ source, location }) => {
        const payload = source.data as unknown as DraggedPayload<T>;
        const dropTargets = location.current.dropTargets;
        const landedHere = dropTargets.some(
          (target) => target.data.containerId === options.containerId,
        );

        if (landedHere) {
          options.onDrop({
            item: payload.item,
            from: payload.source,
            to: { containerId: options.containerId, index: insertionIndex.value ?? 0 },
          });
        }
        else if (dropTargets.length === 0 && payload.source.containerId === options.containerId) {
          // Nothing in the whole group claimed this drop: it's cancelled.
          // Only the origin container reports it, so it only fires once.
          options.onDrop({
            item: payload.item,
            from: payload.source,
            to: null,
          });
        }

        isOver.value = false;
        insertionIndex.value = null;
      },
    });

    onCleanup(stop);
  });

  return { isOver, insertionIndex };
}
