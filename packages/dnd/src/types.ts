/** What actually happened at drop — the one shape shared by every variant.
 * The engine never mutates application data itself: it only ever hands you
 * this, and what you do with it (call a store action, patch a local form,
 * save a layout) is entirely up to the call site. */
export interface DragDropResult<T = unknown> {
  item: T;
  from: { containerId: string; index: number };
  /** `null` means the item was released outside any valid drop target —
   * treat it as a cancelled drag, nothing moved. */
  to: { containerId: string; index: number } | null;
}

export type Axis = "vertical" | "horizontal";
