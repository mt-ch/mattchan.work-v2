/**
 * Where the Index is in its open and close motion. `opening` and `closing`
 * are mid-animation; `open` and `closed` are at rest.
 */
export type IndexPhase = "closed" | "opening" | "open" | "closing";

/** The two phases the Index rests in, and the ends its motion runs toward. */
export type IndexRest = "open" | "closed";

/**
 * What moves the Index between phases: a request to open or close (animated
 * or instant), or the animation reaching one of its ends.
 */
export type IndexPhaseEvent =
  | { type: "open"; animate: boolean }
  | { type: "close"; animate: boolean }
  | { type: "settled"; at: IndexRest };

/**
 * The phase the Index moves to after an event. A request mid-animation turns
 * it the other way (the other direction's timeline takes over from where
 * things are), or snaps to the end state when motion isn't allowed, so
 * toggling quickly always ends open or closed. A request without motion also
 * finishes an animation already heading the same way. A settle from the
 * direction it has turned away from is stale and ignored.
 *
 * @param phase - The current phase.
 * @param event - What happened.
 * @returns The next phase.
 */
export function nextIndexPhase(
  phase: IndexPhase,
  event: IndexPhaseEvent,
): IndexPhase {
  switch (event.type) {
    case "open":
      if (phase === "open") return phase;
      return event.animate ? "opening" : "open";

    case "close":
      if (phase === "closed") return phase;
      return event.animate ? "closing" : "closed";

    case "settled":
      // A settle from the other direction is stale; the motion has reversed
      if (phase === "opening" && event.at === "open") return "open";
      if (phase === "closing" && event.at === "closed") return "closed";
      return phase;
  }
}

/**
 * Whether the Index is on screen in a phase. It stays shown while closing so
 * the close animation can play.
 *
 * @param phase - The current phase.
 * @returns True unless the Index is fully closed.
 */
export function isIndexShown(phase: IndexPhase): boolean {
  return phase !== "closed";
}

/** Where the Index is in its open and close motion, as its contents see it. */
export type IndexMotion = {
  /** Whether the Index is on screen, including while it closes. */
  shown: boolean;
  /** Whether the open motion has settled with the Index open. */
  settled: boolean;
  /** Whether the Index is on screen and not closing, so it's open or opening. */
  heldOpen: boolean;
};

/**
 * Describes a phase for the Index's contents.
 *
 * @param phase - The current phase.
 * @returns Whether the Index is shown, settled open, and held open.
 */
export function toIndexMotion(phase: IndexPhase): IndexMotion {
  return {
    shown: isIndexShown(phase),
    settled: phase === "open",
    heldOpen: phase === "opening" || phase === "open",
  };
}
