import type { UnlockCondition } from '@kanopa/types';
import { UnlockConditionType } from '@kanopa/types';

/** Whether adding an edge `targetNode -> requiredNode` (meaning `targetNode`
 * depends on `requiredNode`'s completion) would close a cycle, given the
 * existing completion-condition dependency graph. Node ids are shaped
 * `content:${id}` / `stage:${id}`. */
export function wouldCreateCycle(
  conditions: UnlockCondition[],
  targetNode: string,
  requiredNode: string,
): boolean {
  if (targetNode === requiredNode) return true;

  const edges = new Map<string, string[]>();
  for (const c of conditions) {
    if (c.type !== UnlockConditionType.Completion) continue;
    const node = c.content ? `content:${c.content.id}` : `stage:${c.stage!.id}`;
    const dep = c.requiredContent
      ? `content:${c.requiredContent.id}`
      : `stage:${c.requiredStage!.id}`;
    if (!edges.has(node)) edges.set(node, []);
    edges.get(node)!.push(dep);
  }

  const visited = new Set<string>();
  const stack = [requiredNode];
  while (stack.length) {
    const current = stack.pop()!;
    if (current === targetNode) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const dep of edges.get(current) ?? []) stack.push(dep);
  }
  return false;
}
