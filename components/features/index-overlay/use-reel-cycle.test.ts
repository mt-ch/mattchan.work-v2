// Third-party libraries
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Local modules
import { reelConfig } from "./config";
import type { ProjectRow } from "./index-view";
import { useReelCycle } from "./use-reel-cycle";

/** Rows a, c and d can open; b can't. */
const ROWS = ["a", "b", "c", "d"].map(
  (key) => ({ key, canOpen: key !== "b" }) as ProjectRow,
);

/** The dwell, in ms. */
const DWELL = reelConfig.dwellMs;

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
 * @param settled - Whether the open motion has settled.
 * @returns The render result.
 */
function renderCycle(settled = true) {
  return renderHook(
    (props: { settled: boolean }) =>
      useReelCycle(ROWS, { shown: true, settled: props.settled }),
    { initialProps: { settled } },
  );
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

  it("waits for the open motion to settle", () => {
    const { result, rerender } = renderCycle(false);

    wait(DWELL * 2);
    expect(result.current.open).toBe("a");

    rerender({ settled: true });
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

    act(() => result.current.hover("c"));
    wait(DWELL * 2);
    expect(result.current.open).toBe("c");

    act(() => result.current.leave());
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
