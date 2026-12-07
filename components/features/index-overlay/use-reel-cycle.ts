"use client";

// React and Next.js
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useReducer,
  useState,
} from "react";

// Local modules
import type { IndexMotion } from "./index-phase";
import { canRowOpen, type ProjectRow } from "./index-view";
import {
  isReelCyclePaused,
  nextReelCycle,
  startReelCycle,
  type ReelCycle,
  type ReelCycleEvent,
  type ReelCycleInput,
} from "./reel-cycle";
import { useCycleTimer } from "./use-cycle-timer";

/**
 * Drives which Project list row is open. The first row that can open starts
 * open and, once the Index's open motion has settled, the open row moves on
 * every dwell. The pointer or focus entering a row opens it, and the cycle
 * stays paused until neither is in the list. Each time the Index heads open,
 * even part way through closing, the cycle starts from the first row again.
 *
 * @param rows - The Project list rows, in order.
 * @param index - Where the Index is in its open and close motion.
 * @returns The open row's key, handlers for the pointer or focus entering a
 * row and leaving the list, and a callback ref for the list.
 */
export function useReelCycle(
  rows: ProjectRow[],
  { settled, heldOpen }: IndexMotion,
) {
  const openable = useMemo(
    () => rows.filter(canRowOpen).map((row) => row.key),
    [rows],
  );

  const [cycle, dispatch] = useReducer(
    (state: ReelCycle, event: ReelCycleEvent) =>
      nextReelCycle(state, event, openable),
    openable,
    startReelCycle,
  );

  // Reset as the Index heads open, before paint; the close motion keeps its row
  useLayoutEffect(() => {
    if (heldOpen) dispatch({ type: "reset" });
  }, [heldOpen]);

  // Below lg the timer watches the list to tick only while it's on screen
  const [list, listRef] = useState<Element | null>(null);
  const tick = useCallback(() => dispatch({ type: "tick" }), []);
  useCycleTimer(list, settled && !isReelCyclePaused(cycle), tick);

  const enter = useCallback(
    (key: string, by: ReelCycleInput) => dispatch({ type: "enter", key, by }),
    [],
  );
  const leave = useCallback(
    (by: ReelCycleInput) => dispatch({ type: "leave", by }),
    [],
  );

  return { open: cycle.open, enter, leave, listRef };
}
