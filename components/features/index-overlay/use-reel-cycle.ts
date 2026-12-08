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
import { indexMotionConfig } from "./motion-config";
import {
  isReelCyclePaused,
  nextOpenable,
  nextReelCycle,
  startReelCycle,
  type ReelCycle,
  type ReelCycleEvent,
  type ReelCycleInput,
} from "./reel-cycle";
import { useCycleTimer } from "./use-cycle-timer";
import { useHoverIntent } from "./use-hover-intent";

/**
 * Drives which Project list row is open. The first row that can open starts
 * open and, once the Index's open motion has settled, the open row moves on
 * every dwell. Focusing a row opens it straight away; the pointer opens a row
 * once it has stayed on it for the hover intent dwell, so brushing past rows
 * opens none of them. Either pauses the cycle until neither is in the list.
 * Each time the Index heads open, even part way through closing, the cycle
 * starts from the first row again.
 *
 * @param rows - The Project list rows, in order.
 * @param index - Where the Index is in its open and close motion.
 * @returns The open row's key, the keys of rows whose Reels to preload (the
 * next in the cycle and the row the pointer is waiting on), handlers for the
 * pointer or focus entering a row and leaving the list, and a callback ref
 * for the list.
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

  const { pending, enter, leave } = useCycleInput(dispatch);
  const preload = toPreload(cycle.open, pending, openable);

  return { open: cycle.open, preload, enter, leave, listRef };
}

/**
 * Turns the pointer or focus entering a row and leaving the list into cycle
 * events: focus enters straight away, the pointer only once it has stayed on
 * a row for the hover intent dwell, and the pointer leaving drops that wait.
 *
 * @param dispatch - Sends an event to the cycle.
 * @returns The row the pointer is waiting on, and the enter and leave handlers.
 */
function useCycleInput(dispatch: (event: ReelCycleEvent) => void) {
  /**
   * Opens a row the pointer has stayed on for the dwell.
   *
   * @param key - The row's key.
   */
  const enterByPointer = useCallback(
    (key: string) => dispatch({ type: "enter", key, by: "pointer" }),
    [dispatch],
  );
  const { pending, hover, cancel } = useHoverIntent(
    enterByPointer,
    indexMotionConfig.rows.hoverIntentMs,
  );

  /**
   * Handles the pointer or focus entering a row: focus opens it at once, the
   * pointer starts the dwell.
   *
   * @param key - The row's key.
   * @param by - Whether the pointer or focus entered.
   */
  const enter = useCallback(
    (key: string, by: ReelCycleInput) => {
      if (by === "pointer") hover(key);
      else dispatch({ type: "enter", key, by });
    },
    [dispatch, hover],
  );
  /**
   * Handles the pointer or focus leaving the list, dropping any dwell when
   * the pointer leaves.
   *
   * @param by - Whether the pointer or focus left.
   */
  const leave = useCallback(
    (by: ReelCycleInput) => {
      if (by === "pointer") cancel();
      dispatch({ type: "leave", by });
    },
    [dispatch, cancel],
  );

  return { pending, enter, leave };
}

/**
 * The rows whose Reels to load ahead of opening: the next row in the cycle
 * and the row the pointer is waiting on, leaving out the open row.
 *
 * @param open - Key of the open row, or null.
 * @param pending - Key of the row the pointer is waiting on, or null.
 * @param openable - Keys of the rows that can open, in list order.
 * @returns The keys, without repeats.
 */
function toPreload(
  open: string | null,
  pending: string | null,
  openable: readonly string[],
) {
  const next = openable.length > 0 ? nextOpenable(open, openable) : null;
  const keys = [next, pending].filter(
    (key): key is string =>
      key !== null && key !== open && openable.includes(key),
  );

  return [...new Set(keys)];
}
