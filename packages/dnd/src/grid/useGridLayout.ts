import {
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { ref, watchEffect, type Ref } from "vue";
import { useDraggable } from "../core/useDraggable.js";

export interface GridSwapResult<T> {
  a: { cellId: string; item: T };
  b: { cellId: string; item: T };
}

export interface UseGridCellOptions<T> {
  groupId: string;
  cellId: string;
  item: () => T;
  onSwap: (result: GridSwapResult<T>) => void;
  disabled?: Ref<boolean>;
}

/**
 * One cell of a fixed grid (dashboard widget layout). Unlike a sortable
 * list, there's no insertion index to compute: dropping widget A on widget
 * B swaps the two — deliberately, to stay "easy to configure" without
 * resize/collision logic. Register this once per rendered cell.
 */
export function useGridCell<T>(
  el: Ref<HTMLElement | null>,
  options: UseGridCellOptions<T>,
) {
  const { isDragging } = useDraggable(el, {
    groupId: options.groupId,
    item: options.item,
    source: () => ({ containerId: options.cellId, index: 0 }),
    disabled: options.disabled,
  });

  const isOver = ref(false);

  function cellIdOf(data: Record<string, unknown>): string {
    return (data.source as { containerId: string }).containerId;
  }

  watchEffect((onCleanup) => {
    const element = el.value;
    if (!element) return;

    const stop = dropTargetForElements({
      element,
      getData: () => ({ groupId: options.groupId, cellId: options.cellId }),
      canDrop: ({ source }) => source.data.groupId === options.groupId,
      onDragEnter: ({ source }) => {
        if (cellIdOf(source.data) === options.cellId) return;
        isOver.value = true;
      },
      onDragLeave: () => {
        isOver.value = false;
      },
      onDrop: ({ source }) => {
        isOver.value = false;
        const originCellId = cellIdOf(source.data);
        if (originCellId === options.cellId) return;

        const payload = source.data as { item: T };
        options.onSwap({
          a: { cellId: originCellId, item: payload.item },
          b: { cellId: options.cellId, item: options.item() },
        });
      },
    });

    onCleanup(stop);
  });

  return { isDragging, isOver };
}
