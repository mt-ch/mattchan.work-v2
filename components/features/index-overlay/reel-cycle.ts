/**
 * Which Project list row is open, showing its Reel, and whether the cycle
 * through the rows is paused because the visitor is hovering or focusing one.
 */
export type ReelCycle = {
  /** Key of the open row, or null when no row can open. */
  open: string | null;
  paused: boolean;
};

/**
 * What moves the cycle: a row hovered or focused, the pointer or focus
 * leaving the Project list, or the Index reopening.
 */
export type ReelCycleEvent =
  { type: "hover"; key: string } | { type: "leave" } | { type: "reset" };

/**
 * The cycle after an event. Hovering a row opens it and pauses; a row that
 * can't open still pauses but leaves the open row as it was. Leaving resumes
 * from the open row. Resetting opens the first row that can open.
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
    case "hover":
      return {
        open: openable.includes(event.key) ? event.key : state.open,
        paused: true,
      };

    case "leave":
      return { ...state, paused: false };

    case "reset":
      return startReelCycle(openable);
  }
}

/**
 * The cycle as the Index opens: the first row that can open is open and the
 * cycle runs.
 *
 * @param openable - Keys of the rows that can open, in list order.
 * @returns The starting cycle.
 */
export function startReelCycle(openable: readonly string[]): ReelCycle {
  return { open: openable[0] ?? null, paused: false };
}
