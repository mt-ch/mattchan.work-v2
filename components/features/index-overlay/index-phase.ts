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
 * The phase the Index moves to after an event. A request mid-animation
 * reverses it, or snaps to the end state when motion isn't allowed, so
 * toggling quickly always ends open or closed. A request without motion also
 * finishes an animation already heading the same way, as when the browser
 * closes the dialog itself.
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
