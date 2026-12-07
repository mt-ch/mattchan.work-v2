// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { nextReelCycle, type ReelCycle } from "./reel-cycle";

/** Rows that can open, in Project list order. */
const OPENABLE = ["a", "c", "d"];

describe("nextReelCycle", () => {
  it("opens a hovered row and pauses", () => {
    const state: ReelCycle = { open: "a", paused: false };

    expect(nextReelCycle(state, { type: "hover", key: "c" }, OPENABLE)).toEqual(
      { open: "c", paused: true },
    );
  });

  it("pauses without changing the open row when the hovered row can't open", () => {
    const state: ReelCycle = { open: "a", paused: false };

    expect(nextReelCycle(state, { type: "hover", key: "b" }, OPENABLE)).toEqual(
      { open: "a", paused: true },
    );
  });

  it("resumes from the open row when the visitor leaves", () => {
    const state: ReelCycle = { open: "c", paused: true };

    expect(nextReelCycle(state, { type: "leave" }, OPENABLE)).toEqual({
      open: "c",
      paused: false,
    });
  });

  it("returns to the first row that can open on reset", () => {
    const state: ReelCycle = { open: "d", paused: true };

    expect(nextReelCycle(state, { type: "reset" }, OPENABLE)).toEqual({
      open: "a",
      paused: false,
    });
  });

  it("opens nothing when no row can open", () => {
    const reset = nextReelCycle(
      { open: null, paused: false },
      { type: "reset" },
      [],
    );

    expect(reset).toEqual({ open: null, paused: false });
    expect(nextReelCycle(reset, { type: "hover", key: "a" }, [])).toEqual({
      open: null,
      paused: true,
    });
  });

  it("moves on to the next row that can open on tick, skipping rows that can't", () => {
    const state: ReelCycle = { open: "a", paused: false };

    expect(nextReelCycle(state, { type: "tick" }, OPENABLE)).toEqual({
      open: "c",
      paused: false,
    });
  });

  it("wraps from the last row that can open to the first on tick", () => {
    const state: ReelCycle = { open: "d", paused: false };

    expect(nextReelCycle(state, { type: "tick" }, OPENABLE)).toEqual({
      open: "a",
      paused: false,
    });
  });

  it("ignores tick while paused", () => {
    const state: ReelCycle = { open: "c", paused: true };

    expect(nextReelCycle(state, { type: "tick" }, OPENABLE)).toBe(state);
  });

  it("ticks on from the row it was on after leave", () => {
    const paused = nextReelCycle(
      { open: "a", paused: false },
      { type: "hover", key: "c" },
      OPENABLE,
    );
    const resumed = nextReelCycle(paused, { type: "leave" }, OPENABLE);

    expect(nextReelCycle(resumed, { type: "tick" }, OPENABLE)).toEqual({
      open: "d",
      paused: false,
    });
  });

  it("ignores tick when no row can open", () => {
    const state: ReelCycle = { open: null, paused: false };

    expect(nextReelCycle(state, { type: "tick" }, [])).toEqual(state);
  });
});
