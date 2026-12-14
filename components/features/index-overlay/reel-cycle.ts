/**
 * Which Project list row is open, showing its Reel, and whether the pointer
 * or focus is in the Project list. Either one pauses the cycle.
 */
export type ReelCycle = {
  /** Key of the open row, or null when no row can open. */
  open: string | null;
  /** Whether the pointer is over the Project list. */
  hovered: boolean;
  /** Whether focus is inside the Project list. */
  focused: boolean;
};

/** How the visitor reached or left the Project list. */
export type ReelCycleInput = "pointer" | "focus";

/**
 * What moves the cycle: the pointer or focus entering a row or leaving the
 * Project list, a dwell passing, or the Index reopening.
 */
export type ReelCycleEvent =
  | { type: "enter"; key: string; by: ReelCycleInput }
  | { type: "leave"; by: ReelCycleInput }
  | { type: "tick" }
  | { type: "reset" };

/** The state field each input sets while it's in the Project list. */
const HELD_BY = { pointer: "hovered", focus: "focused" } as const;

/**
 * The cycle after an event. Entering a row opens it and pauses; a row that
 * can't open still pauses but leaves the open row as it was. Leaving resumes
 * from the open row once neither the pointer nor focus is in the list. A tick
 * opens the next row that can open, wrapping round, unless paused. Resetting
 * opens the first row that can open.
 *
 * @param state - The current cycle.
 * @param event - What happened.
 * @param openable - Keys of the rows that can open, in list order.
 * @returns The next cycle.
 */
export function nextReelCycle(
  state: ReelCycle,
  event: ReelCycleEvent,
  openable: readonly string[],
): ReelCycle {
  switch (event.type) {
    case "enter":
      return {
        ...state,
        open: openable.includes(event.key) ? event.key : state.open,
        [HELD_BY[event.by]]: true,
      };

    case "leave":
      return { ...state, [HELD_BY[event.by]]: false };

    case "tick":
      if (isReelCyclePaused(state) || openable.length === 0) return state;
      return { ...state, open: nextOpenable(state.open, openable) };

    case "reset":
      return startReelCycle(openable);
  }
}

/**
 * Whether the cycle is paused, because the pointer or focus is in the list.
 *
 * @param state - The cycle.
 * @returns True while either is in the Project list.
 */
export function isReelCyclePaused(state: ReelCycle): boolean {
  return state.hovered || state.focused;
}

/**
 * The row that opens after another, wrapping from the last to the first. A
 * row no longer in the list counts as before the first.
 *
 * @param open - Key of the open row, or null.
 * @param openable - Keys of the rows that can open, in list order; not empty.
 * @returns Key of the next row to open.
 */
export function nextOpenable(open: string | null, openable: readonly string[]) {
  const at = open === null ? -1 : openable.indexOf(open);

  return openable[(at + 1) % openable.length];
}

/**
 * The cycle as the Index opens: the first row that can open is open and the
 * cycle runs.
 *
 * @param openable - Keys of the rows that can open, in list order.
 * @returns The starting cycle.
 */
export function startReelCycle(openable: readonly string[]): ReelCycle {
  return { open: openable[0] ?? null, hovered: false, focused: false };
}
