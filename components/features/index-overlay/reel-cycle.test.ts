// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import {
  isReelCyclePaused,
  nextReelCycle,
  startReelCycle,
  type ReelCycle,
  type ReelCycleEvent,
} from "./reel-cycle";

/** Rows that can open, in Project list order. */
const OPENABLE = ["a", "c", "d"];

/** The cycle running with nothing hovered or focused. */
const RUNNING: ReelCycle = { open: "a", hovered: false, focused: false };

/**
 * Runs events through the cycle in order.
 *
 * @param state - The cycle to start from.
 * @param events - What happened, in order.
 * @param openable - Keys of the rows that can open.
 * @returns The cycle after every event.
 */
function run(
  state: ReelCycle,
  events: ReelCycleEvent[],
  openable: readonly string[] = OPENABLE,
): ReelCycle {
  return events.reduce((s, e) => nextReelCycle(s, e, openable), state);
}

describe("nextReelCycle", () => {
  it("opens a hovered row and pauses", () => {
    const next = run(RUNNING, [{ type: "enter", key: "c", by: "pointer" }]);

    expect(next.open).toBe("c");
    expect(isReelCyclePaused(next)).toBe(true);
  });

  it("opens a focused row and pauses", () => {
    const next = run(RUNNING, [{ type: "enter", key: "d", by: "focus" }]);

    expect(next.open).toBe("d");
    expect(isReelCyclePaused(next)).toBe(true);
  });

  it("pauses without changing the open row when the entered row can't open", () => {
    const next = run(RUNNING, [{ type: "enter", key: "b", by: "pointer" }]);

    expect(next.open).toBe("a");
    expect(isReelCyclePaused(next)).toBe(true);
  });

  it("resumes from the open row when the visitor leaves", () => {
    const next = run(RUNNING, [
      { type: "enter", key: "c", by: "pointer" },
      { type: "leave", by: "pointer" },
    ]);

    expect(next.open).toBe("c");
    expect(isReelCyclePaused(next)).toBe(false);
  });

  it("stays paused while focus is in the list after the pointer leaves", () => {
    const next = run(RUNNING, [
      { type: "enter", key: "c", by: "focus" },
      { type: "enter", key: "c", by: "pointer" },
      { type: "leave", by: "pointer" },
      { type: "tick" },
    ]);

    expect(next.open).toBe("c");
    expect(isReelCyclePaused(next)).toBe(true);
  });

  it("stays paused while the pointer is in the list after focus leaves", () => {
    const next = run(RUNNING, [
      { type: "enter", key: "c", by: "pointer" },
      { type: "enter", key: "c", by: "focus" },
      { type: "leave", by: "focus" },
      { type: "tick" },
    ]);

    expect(next.open).toBe("c");
    expect(isReelCyclePaused(next)).toBe(true);
  });

  it("resumes once both the pointer and focus have left", () => {
    const next = run(RUNNING, [
      { type: "enter", key: "c", by: "pointer" },
      { type: "enter", key: "c", by: "focus" },
      { type: "leave", by: "focus" },
      { type: "leave", by: "pointer" },
    ]);

    expect(isReelCyclePaused(next)).toBe(false);
  });

  it("returns to the first row that can open on reset", () => {
    const state: ReelCycle = { open: "d", hovered: true, focused: true };

    expect(run(state, [{ type: "reset" }])).toEqual(RUNNING);
  });

  it("opens nothing when no row can open", () => {
    const reset = run(RUNNING, [{ type: "reset" }], []);
    expect(reset.open).toBeNull();

    const entered = run(
      reset,
      [{ type: "enter", key: "a", by: "pointer" }],
      [],
    );
    expect(entered.open).toBeNull();
    expect(isReelCyclePaused(entered)).toBe(true);
  });

  it("moves on to the next row that can open on tick, skipping rows that can't", () => {
    expect(run(RUNNING, [{ type: "tick" }]).open).toBe("c");
  });

  it("wraps from the last row that can open to the first on tick", () => {
    expect(run({ ...RUNNING, open: "d" }, [{ type: "tick" }]).open).toBe("a");
  });

  it("ignores tick while paused", () => {
    const state: ReelCycle = { open: "c", hovered: true, focused: false };

    expect(nextReelCycle(state, { type: "tick" }, OPENABLE)).toBe(state);
  });

  it("ticks on from the row it was on after leave", () => {
    const next = run(RUNNING, [
      { type: "enter", key: "c", by: "pointer" },
      { type: "leave", by: "pointer" },
      { type: "tick" },
    ]);

    expect(next.open).toBe("d");
  });

  it("ignores tick when no row can open", () => {
    const state: ReelCycle = { open: null, hovered: false, focused: false };

    expect(nextReelCycle(state, { type: "tick" }, [])).toEqual(state);
  });
});

describe("startReelCycle", () => {
  it("opens the first row that can open, running", () => {
    expect(startReelCycle(OPENABLE)).toEqual(RUNNING);
  });
});
