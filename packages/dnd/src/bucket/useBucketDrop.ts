import type { Ref } from "vue";
import { useSortableList } from "../sortable/useSortableList.js";
import type { Axis, DragDropResult } from "../types.js";

export interface UseBucketDropOptions<T> {
  groupId: string;
  axis?: Axis;
  onDrop: (result: DragDropResult<T>) => void;
}

/**
 * Classification — a pool of unassigned items plus N named buckets, all
 * sharing one `groupId` so an item can move from the pool into a bucket, or
 * between buckets. Built on `useSortableList`: there's no separate bucket
 * mechanic, just several sortable containers that happen to accept each
 * other's items. Used for the future quiz "bucketing" question, authoring
 * and learner-facing alike.
 */
export function useBucketDrop<T>(
  containerEls: Record<string, Ref<HTMLElement | null>>,
  options: UseBucketDropOptions<T>,
) {
  const containers: Record<string, ReturnType<typeof useSortableList<T>>> = {};

  for (const [containerId, el] of Object.entries(containerEls)) {
    containers[containerId] = useSortableList<T>(el, {
      groupId: options.groupId,
      containerId,
      axis: options.axis ?? "vertical",
      onDrop: options.onDrop,
    });
  }

  return containers;
}
