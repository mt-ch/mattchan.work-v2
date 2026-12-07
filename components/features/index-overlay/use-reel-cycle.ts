"use client";

// React and Next.js
import { useCallback, useEffect, useMemo, useReducer } from "react";

// Local modules
import type { ProjectRow } from "./index-view";
import {
  nextReelCycle,
  startReelCycle,
  type ReelCycle,
  type ReelCycleEvent,
} from "./reel-cycle";

/**
 * Drives which Project list row is open. The first row that can open starts
 * open, hovering or focusing a row opens it, and once the Index has fully
 * closed the cycle resets so reopening starts from the first row again.
 *
 * @param rows - The Project list rows, in order.
 * @param shown - Whether the Index is on screen, including while it closes.
 * @returns The open row's key, and handlers for hovering a row and leaving the list.
 */
export function useReelCycle(rows: ProjectRow[], shown: boolean) {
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

  const hover = useCallback(
    (key: string) => dispatch({ type: "hover", key }),
    [],
  );
  const leave = useCallback(() => dispatch({ type: "leave" }), []);

  return { open: cycle.open, paused: cycle.paused, hover, leave };
}
