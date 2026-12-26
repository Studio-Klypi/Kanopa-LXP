import type { Ref } from "vue";
import { useDraggable } from "../core/useDraggable.js";
import { useDropContainer } from "../core/useDropContainer.js";
import type { Axis, DragDropResult } from "../types.js";

export interface UseSortableListOptions<T> {
  groupId: string;
  containerId: string;
  axis?: Axis;
  onDrop: (result: DragDropResult<T>) => void;
}

/**
 * A reorderable list — modules, contents, sections, or a future quiz
 * "ordering" question (a single-container special case of the same thing).
 * Register the list's root element once, then call the returned `useItem`
 * from inside each item's own component (its `setup()`, during a `v-for`) to
 * make that item draggable within the list.
 */
export function useSortableList<T>(
  containerEl: Ref<HTMLElement | null>,
  options: UseSortableListOptions<T>,
) {
  const { isOver, insertionIndex } = useDropContainer<T>(containerEl, {
    groupId: options.groupId,
    containerId: options.containerId,
    axis: options.axis,
    onDrop: options.onDrop,
  });

  function useItem(
    el: Ref<HTMLElement | null>,
    index: Ref<number>,
    item: () => T,
  ) {
    return useDraggable(el, {
      groupId: options.groupId,
      item,
      source: () => ({ containerId: options.containerId, index: index.value }),
    });
  }

  return { isOver, insertionIndex, useItem };
}
