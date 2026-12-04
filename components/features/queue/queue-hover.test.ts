// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { queueConfig } from "./config";
import { isStill, stepHover, type HoverState } from "./queue-hover";

const rest: HoverState = { at: null, atVelocity: 0, amount: 0 };
const spring = {
  rate: queueConfig.hoverRate,
  stiffness: queueConfig.hoverStiffness,
  damping: queueConfig.hoverDamping,
  dt: 0.05,
  still: true,
};

describe("stepHover", () => {
  it("snaps to the first target", () => {
    const next = stepHover({
      ...spring,
      state: rest,
      hovered: "3",
    });

    expect(next.at).toBe(3);
    expect(next.atVelocity).toBe(0);
    expect(next.amount).toBeGreaterThan(0);
  });

  it("springs toward a new target without a jump", () => {
    let state: HoverState = { at: 3, atVelocity: 0, amount: 1 };
    const steps: number[] = [];

    for (let i = 0; i < 200; i++) {
      const before = state.at ?? 0;
      state = stepHover({ ...spring, state, hovered: "4" });
      steps.push(Math.abs((state.at ?? 0) - before));
    }

    expect(state.at).toBeCloseTo(4);
    expect(Math.max(...steps)).toBeLessThan(0.5);
  });

  it("overshoots slightly at the default damping, then settles", () => {
    let state: HoverState = { at: 3, atVelocity: 0, amount: 1 };
    let peak = 3;

    for (let i = 0; i < 200; i++) {
      state = stepHover({ ...spring, dt: 0.016, state, hovered: "4" });
      peak = Math.max(peak, state.at ?? peak);
    }

    expect(peak).toBeGreaterThan(4);
    expect(peak).toBeLessThan(4.2);
    expect(state.at).toBeCloseTo(4);
  });

  it("eases the amount down while the Queue is moving", () => {
    const next = stepHover({
      ...spring,
      still: false,
      state: { at: 3, atVelocity: 0, amount: 1 },
      hovered: "3",
    });

    expect(next.at).toBe(3);
    expect(next.amount).toBeLessThan(1);
  });

  it("caps long frames", () => {
    const start: HoverState = { at: 3, atVelocity: 0, amount: 0.5 };
    const long = stepHover({
      ...spring,
      dt: 60,
      state: start,
      hovered: "4",
    });
    const capped = stepHover({
      ...spring,
      dt: 0.1,
      state: start,
      hovered: "4",
    });

    expect(long.at).toBeCloseTo(capped.at ?? 0);
    expect(long.amount).toBeCloseTo(capped.amount);
    expect(long.amount).toBeLessThan(1);
  });

  it("eases down when unhovered, then lets go of the centre", () => {
    let state: HoverState = { at: 3, atVelocity: 0, amount: 1 };
    state = stepHover({ ...spring, state, hovered: null });

    expect(state.at).toBe(3);
    expect(state.amount).toBeLessThan(1);

    for (let i = 0; i < 100; i++)
      state = stepHover({ ...spring, state, hovered: null });
    expect(state).toEqual(rest);
  });
});

describe("isStill", () => {
  it("is true only near zero speed in either direction", () => {
    expect(isStill(0)).toBe(true);
    expect(isStill(-0.5)).toBe(false);
    expect(isStill(0.5)).toBe(false);
  });
});
