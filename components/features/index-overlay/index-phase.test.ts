// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import {
  isIndexShown,
  nextIndexPhase,
  toIndexMotion,
  type IndexPhase,
  type IndexPhaseEvent,
} from "./index-phase";

describe("nextIndexPhase", () => {
  it("animates open and settles open", () => {
    const opening = nextIndexPhase("closed", { type: "open", animate: true });

    expect(opening).toBe("opening");
    expect(nextIndexPhase(opening, { type: "settled", at: "open" })).toBe(
      "open",
    );
  });

  it("animates closed and settles closed", () => {
    const closing = nextIndexPhase("open", { type: "close", animate: true });

    expect(closing).toBe("closing");
    expect(nextIndexPhase(closing, { type: "settled", at: "closed" })).toBe(
      "closed",
    );
  });

  it("switches instantly when motion isn't allowed", () => {
    expect(nextIndexPhase("closed", { type: "open", animate: false })).toBe(
      "open",
    );
    expect(nextIndexPhase("open", { type: "close", animate: false })).toBe(
      "closed",
    );
  });

  it("reverses when interrupted mid-animation", () => {
    expect(nextIndexPhase("opening", { type: "close", animate: true })).toBe(
      "closing",
    );
    expect(nextIndexPhase("closing", { type: "open", animate: true })).toBe(
      "opening",
    );
  });

  it("snaps to the end state when interrupted without motion", () => {
    expect(nextIndexPhase("opening", { type: "close", animate: false })).toBe(
      "closed",
    );
    expect(nextIndexPhase("closing", { type: "open", animate: false })).toBe(
      "open",
    );
  });

  it("finishes at once when a request without motion arrives mid-way the same way", () => {
    expect(nextIndexPhase("closing", { type: "close", animate: false })).toBe(
      "closed",
    );
    expect(nextIndexPhase("opening", { type: "open", animate: false })).toBe(
      "open",
    );
  });

  it("ignores a request for the state it is already in or heading to", () => {
    expect(nextIndexPhase("open", { type: "open", animate: true })).toBe(
      "open",
    );
    expect(nextIndexPhase("closed", { type: "close", animate: true })).toBe(
      "closed",
    );
    expect(nextIndexPhase("opening", { type: "open", animate: true })).toBe(
      "opening",
    );
    expect(nextIndexPhase("closing", { type: "close", animate: true })).toBe(
      "closing",
    );
  });

  it("ignores a stale settle from the other direction", () => {
    expect(nextIndexPhase("opening", { type: "settled", at: "closed" })).toBe(
      "opening",
    );
    expect(nextIndexPhase("closing", { type: "settled", at: "open" })).toBe(
      "closing",
    );
  });
});

describe("nextIndexPhase across interruptions", () => {
  /**
   * Runs a sequence of events from a phase.
   *
   * @param from - The phase to start in.
   * @param events - What happens, in order.
   * @returns The phase after the last event.
   */
  const run = (from: IndexPhase, events: IndexPhaseEvent[]) =>
    events.reduce(nextIndexPhase, from);

  it("settles closed when closed mid-opening, ignoring the opening's late settle", () => {
    expect(
      run("closed", [
        { type: "open", animate: true },
        { type: "close", animate: true },
        { type: "settled", at: "open" },
        { type: "settled", at: "closed" },
      ]),
    ).toBe("closed");
  });

  it("settles open when opened mid-closing, ignoring the closing's late settle", () => {
    expect(
      run("open", [
        { type: "close", animate: true },
        { type: "open", animate: true },
        { type: "settled", at: "closed" },
        { type: "settled", at: "open" },
      ]),
    ).toBe("open");
  });

  it("follows the last of several quick toggles", () => {
    expect(
      run("closed", [
        { type: "open", animate: true },
        { type: "close", animate: true },
        { type: "open", animate: true },
        { type: "settled", at: "closed" },
      ]),
    ).toBe("opening");
  });

  it("ignores a settle arriving after the Index is already at rest", () => {
    expect(run("open", [{ type: "settled", at: "closed" }])).toBe("open");
    expect(run("closed", [{ type: "settled", at: "open" }])).toBe("closed");
  });
});

describe("isIndexShown", () => {
  it("keeps the Index on screen until closing has finished", () => {
    expect(isIndexShown("closed")).toBe(false);
    expect(isIndexShown("opening")).toBe(true);
    expect(isIndexShown("open")).toBe(true);
    expect(isIndexShown("closing")).toBe(true);
  });
});

describe("toIndexMotion", () => {
  it("is settled only at rest open", () => {
    expect(toIndexMotion("open").settled).toBe(true);
    expect(toIndexMotion("opening").settled).toBe(false);
    expect(toIndexMotion("closing").settled).toBe(false);
  });

  it("is held open while opening or open, not while closing", () => {
    expect(toIndexMotion("opening").heldOpen).toBe(true);
    expect(toIndexMotion("open").heldOpen).toBe(true);
    expect(toIndexMotion("closing")).toEqual({
      shown: true,
      settled: false,
      heldOpen: false,
    });
    expect(toIndexMotion("closed").heldOpen).toBe(false);
  });
});
