"use client";

// React and Next.js
import { useCallback, useEffect, useMemo, useReducer, useState } from "react";

// Local modules
import type { ProjectRow } from "./index-view";
import {
  nextReelCycle,
  startReelCycle,
  type ReelCycle,
  type ReelCycleEvent,
} from "./reel-cycle";
import { useReelTicker } from "./use-reel-ticker";

/** Where the Index is in its open and close motion. */
type IndexState = {
  /** Whether the Index is on screen, including while it closes. */
  shown: boolean;
  /** Whether the open motion has settled with the Index open. */
  settled: boolean;
};

/**
 * Drives which Project list row is open. The first row that can open starts
 * open and, once the Index's open motion has settled, the open row moves on
 * every dwell. Hovering or focusing a row opens it and pauses the cycle. Once
 * the Index has fully closed the cycle resets, so reopening starts from the
 * first row again.
 *
 * @param rows - The Project list rows, in order.
 * @param index - Where the Index is in its open and close motion.
 * @returns The open row's key, whether the cycle is paused, handlers for
 * hovering a row and leaving the list, and a callback ref for the list.
 */
export function useReelCycle(
  rows: ProjectRow[],
  { shown, settled }: IndexState,
) {
  const openable = useMemo(
    () => rows.filter((row) => row.canOpen).map((row) => row.key),
    [rows],
  );

  const [cycle, dispatch] = useReducer(
    (state: ReelCycle, event: ReelCycleEvent) =>
      nextReelCycle(state, event, openable),
    openable,
    startReelCycle,
  );

  // Reset while hidden so the close motion doesn't show the row jumping
  useEffect(() => {
    if (!shown) dispatch({ type: "reset" });
  }, [shown]);

  // Below lg the ticker watches the list to tick only while it's on screen
  const [list, listRef] = useState<Element | null>(null);
  const tick = useCallback(() => dispatch({ type: "tick" }), []);
  useReelTicker(list, settled && !cycle.paused, tick);

  const hover = useCallback(
    (key: string) => dispatch({ type: "hover", key }),
    [],
  );
  const leave = useCallback(() => dispatch({ type: "leave" }), []);

  return { open: cycle.open, paused: cycle.paused, hover, leave, listRef };
}
