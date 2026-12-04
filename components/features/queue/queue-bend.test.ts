// Third-party libraries
import { describe, expect, it } from "vitest";

// Local modules
import { queueConfig } from "./config";
import { stepBend, type BendState } from "./queue-bend";

const FRAME = 1 / 60;
const REST: BendState = { value: 0, rate: 0 };
const DRIFT = queueConfig.driftSpeed;

/**
 * Steps the bend for some seconds at a constant speed.
 *
 * @param seconds - How long to run.
 * @param added - Speed on top of the drift, in cards per second.
 * @param from - The bend to start from.
 * @param config - Queue config.
 * @returns The bend after every frame.
 */
function run(
  seconds: number,
  added: number,
  from: BendState = REST,
  config = queueConfig,
): BendState[] {
  const frames: BendState[] = [];
  let state = from;
  for (let t = 0; t < seconds; t += FRAME) {
    state = stepBend({
      state,
      speed: DRIFT + added,
      drift: DRIFT,
      dt: FRAME,
      config,
    });
    frames.push(state);
  }

  return frames;
}

/**
 * The final frame of a run.
 *
 * @param frames - Frames from `run`.
 * @returns The last one.
 */
const last = (frames: BendState[]) => frames[frames.length - 1];

describe("stepBend", () => {
  it("stays straight while the speed is the drift alone", () => {
    for (const frame of run(10, 0)) expect(frame.value).toBe(0);
  });

  it("bends with the sign of the added speed", () => {
    expect(last(run(1, 5)).value).toBeGreaterThan(0);
    expect(last(run(1, -5)).value).toBeLessThan(0);
  });

  it("gives a gentle scroll a smaller bend than a fast one", () => {
    const gentle = last(run(6, 1)).value;
    const fast = last(run(6, 8)).value;

    expect(gentle).toBeGreaterThan(0);
    expect(gentle).toBeLessThan(fast / 3);
  });

  it("approaches but never exceeds 1 at a huge speed", () => {
    for (const added of [1000, -1000]) {
      const frames = run(20, added);

      for (const frame of frames) {
        expect(Math.abs(frame.value)).toBeLessThanOrEqual(1);
      }
      expect(Math.abs(last(frames).value)).toBeGreaterThan(0.99);
    }
  });

  it("returns near straight within a few release times once input stops", () => {
    const bent = last(run(6, 8));
    const settled = last(run(queueConfig.bendRelease * 4, 0, bent));

    expect(Math.abs(settled.value)).toBeLessThan(0.05);
  });

  it("builds slower than it releases", () => {
    const full = last(run(10, 8));
    const building = run(10, 8).findIndex((f) => f.value > full.value / 2);
    const releasing = run(10, 0, full).findIndex(
      (f) => f.value < full.value / 2,
    );

    expect(releasing).toBeGreaterThanOrEqual(0);
    expect(building).toBeGreaterThan(releasing * 2);
  });

  it("springs past straight before settling when there is overshoot", () => {
    const frames = run(3, 0, { value: 0.8, rate: 0 });

    expect(Math.min(...frames.map((f) => f.value))).toBeLessThan(-0.05);
    expect(last(frames).value).toBeCloseTo(0, 2);
  });

  it("never crosses straight without overshoot", () => {
    const config = { ...queueConfig, bendOvershoot: 0 };
    const frames = run(3, 0, { value: 0.8, rate: 0 }, config);

    for (const frame of frames) expect(frame.value).toBeGreaterThanOrEqual(0);
    expect(last(frames).value).toBeCloseTo(0, 2);
  });

  it("clamps a huge frame time, so a resumed tab does not jump", () => {
    const input = {
      state: { value: 0.5, rate: 0 },
      speed: 8,
      drift: DRIFT,
      config: queueConfig,
    };

    expect(stepBend({ ...input, dt: 30 })).toEqual(
      stepBend({ ...input, dt: 0.1 }),
    );
    expect(Math.abs(stepBend({ ...input, dt: 30 }).value)).toBeLessThanOrEqual(
      1,
    );
  });

  it("stays stable at the fastest timings the panel allows", () => {
    const config = {
      ...queueConfig,
      bendEase: 0.05,
      bendRelease: 0.05,
      bendOvershoot: 0.9,
    };
    let state = REST;
    for (let i = 0; i < 100; i++) {
      state = stepBend({ state, speed: 0, drift: -3, dt: 0.1, config });
    }

    expect(state.value).toBeCloseTo(Math.tanh(0.3), 2);
  });
});
