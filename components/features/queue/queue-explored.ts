// React and Next.js
import { useSyncExternalStore } from "react";

// Whether the visitor has moved the Queue yet; once true it stays true for the visit
let explored = false;
const listeners = new Set<() => void>();

/**
 * Records that the visitor moved the Queue themselves, by scroll, drag, swipe
 * or arrow key. Only the first call notifies.
 */
export function markExplored() {
  if (explored) return;

  explored = true;
  for (const listener of listeners) listener();
}

/**
 * Adds a listener for the Queue being explored.
 *
 * @param listener - Called when the Queue is first moved.
 * @returns A function that removes the listener.
 */
function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

/**
 * Tracks whether the visitor has moved the Queue yet. False on the server.
 *
 * @returns True once the visitor has scrolled, dragged, swiped or used the arrow keys.
 */
export function useExplored(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => explored,
    () => false,
  );
}
