// Third-party libraries
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Local modules
import { reelConfig } from "./config";
import type { IndexMotion } from "./index-phase";
import type { ProjectRow } from "./index-view";
import { indexMotionConfig } from "./motion-config";
import type { ReelFrame } from "./reel-frames";
import { useReelCycle } from "./use-reel-cycle";

/** Rows a, c and d have a Reel, so can open; b has none. */
const ROWS = ["a", "b", "c", "d"].map(
  (key) =>
    ({ key, frames: key === "b" ? [] : [{} as ReelFrame] }) as ProjectRow,
);

/** The Index settled open. */
const OPEN: IndexMotion = { shown: true, settled: true, heldOpen: true };

/** The dwell, in ms. */
const DWELL = reelConfig.dwellMs;

/** The hover intent dwell, in ms. */
const INTENT = indexMotionConfig.rows.hoverIntentMs;

/** Callbacks of the IntersectionObservers the hook created. */
let observers: IntersectionObserverCallback[] = [];

/**
 * Stubs the media queries the hook reads.
 *
 * @param env.reduced - Whether reduced motion is requested.
 * @param env.desktop - Whether the viewport is at `lg` or wider.
 */
function stubMedia({ reduced = false, desktop = true } = {}) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reduced : desktop,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

/**
 * Sets whether the tab is hidden and tells the page.
 *
 * @param hidden - Whether the tab is hidden.
 */
function setTabHidden(hidden: boolean) {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(
    hidden ? "hidden" : "visible",
  );
  act(() => void document.dispatchEvent(new Event("visibilitychange")));
}

/**
 * Renders the hook with the Index shown.
 *
 * @param motion - Where the Index is in its motion; settled open by default.
 * @returns The render result.
 */
function renderCycle(motion: IndexMotion = OPEN) {
  return renderHook((index: IndexMotion) => useReelCycle(ROWS, index), {
    initialProps: motion,
  });
}

/**
 * Lets time pass.
 *
 * @param ms - How long, in ms.
 */
function wait(ms: number) {
  act(() => void vi.advanceTimersByTime(ms));
}

beforeEach(() => {
  vi.useFakeTimers();
  stubMedia();
  observers = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        observers.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useReelCycle auto-cycle", () => {
  it("opens the next row that can open after each dwell", () => {
    const { result } = renderCycle();

    wait(DWELL - 1);
    expect(result.current.open).toBe("a");
    wait(1);
    expect(result.current.open).toBe("c");
    wait(DWELL);
    expect(result.current.open).toBe("d");
  });

  it("starts from the first row again when reopened during the close motion", () => {
    const { result, rerender } = renderCycle();
    wait(DWELL);
    expect(result.current.open).toBe("c");

    // The row holds while closing, so the close motion doesn't jump
    rerender({ shown: true, settled: false, heldOpen: false });
    expect(result.current.open).toBe("c");

    rerender({ ...OPEN, settled: false });
    expect(result.current.open).toBe("a");
  });

  it("stays paused while focus is in the list after the pointer leaves", () => {
    const { result } = renderCycle();

    act(() => result.current.enter("c", "focus"));
    act(() => result.current.enter("c", "pointer"));
    act(() => result.current.leave("pointer"));
    wait(DWELL * 2);
    expect(result.current.open).toBe("c");
  });

  it("waits for the open motion to settle", () => {
    const { result, rerender } = renderCycle({ ...OPEN, settled: false });

    wait(DWELL * 2);
    expect(result.current.open).toBe("a");

    rerender(OPEN);
    wait(DWELL);
    expect(result.current.open).toBe("c");
  });

  it("never cycles under reduced motion", () => {
    stubMedia({ reduced: true });
    const { result } = renderCycle();

    wait(DWELL * 3);
    expect(result.current.open).toBe("a");
  });

  it("pauses while the tab is hidden", () => {
    const { result } = renderCycle();

    setTabHidden(true);
    wait(DWELL * 2);
    expect(result.current.open).toBe("a");

    setTabHidden(false);
    wait(DWELL);
    expect(result.current.open).toBe("c");
  });

  it("gives a full dwell after the visitor leaves the list", () => {
    const { result } = renderCycle();

    act(() => result.current.enter("c", "pointer"));
    wait(DWELL * 2);
    expect(result.current.open).toBe("c");

    act(() => result.current.leave("pointer"));
    wait(DWELL - 1);
    expect(result.current.open).toBe("c");
    wait(1);
    expect(result.current.open).toBe("d");
  });

  it("below lg, cycles only while the list is on screen", () => {
    stubMedia({ desktop: false });
    const { result } = renderCycle();
    act(() => result.current.listRef(document.createElement("ul")));

    wait(DWELL * 2);
    expect(result.current.open).toBe("a");

    /** Reports whether the list is on screen to every observer. */
    const report = (isIntersecting: boolean) =>
      act(() => {
        const entry = { isIntersecting } as IntersectionObserverEntry;
        observers.forEach((cb) => cb([entry], {} as IntersectionObserver));
      });

    report(true);
    wait(DWELL);
    expect(result.current.open).toBe("c");

    report(false);
    wait(DWELL * 2);
    expect(result.current.open).toBe("c");
  });
});

describe("useReelCycle hover intent", () => {
  it("opens a hovered row only after the intent dwell", () => {
    const { result } = renderCycle();

    act(() => result.current.enter("c", "pointer"));
    wait(INTENT - 1);
    expect(result.current.open).toBe("a");
    wait(1);
    expect(result.current.open).toBe("c");
  });

  it("opens nothing when the pointer leaves before the intent dwell", () => {
    const { result } = renderCycle();

    act(() => result.current.enter("c", "pointer"));
    wait(INTENT - 1);
    act(() => result.current.leave("pointer"));
    wait(INTENT);
    expect(result.current.open).toBe("a");
  });

  it("opens only the last row hovered when brushing past others", () => {
    const { result } = renderCycle();

    act(() => result.current.enter("c", "pointer"));
    wait(INTENT - 1);
    act(() => result.current.enter("d", "pointer"));
    wait(INTENT - 1);
    expect(result.current.open).toBe("a");
    wait(1);
    expect(result.current.open).toBe("d");
  });

  it("keeps cycling while the pointer passes over before the intent dwell", () => {
    const { result } = renderCycle();

    wait(DWELL - INTENT / 2);
    act(() => result.current.enter("d", "pointer"));
    wait(INTENT / 2);
    expect(result.current.open).toBe("c");
  });

  it("opens a focused row straight away", () => {
    const { result } = renderCycle();

    act(() => result.current.enter("c", "focus"));
    expect(result.current.open).toBe("c");
  });

  it("names the next row and the hovered row for preloading", () => {
    const { result } = renderCycle();
    expect(result.current.preload).toEqual(["c"]);

    act(() => result.current.enter("d", "pointer"));
    expect(result.current.preload).toEqual(["c", "d"]);
  });
});
