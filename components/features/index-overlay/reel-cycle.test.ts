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
});
