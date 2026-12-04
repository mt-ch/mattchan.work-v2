// Local modules
import type { QueueConfig } from "./config";
import { MAX_DT } from "./queue-step";

/** The bend's spring: where it is and how fast it is moving. */
export type BendState = {
  /** The bend, -1 to 1 of the full elbow; 0 is straight. */
  value: number;
  /** Rate of change of the bend, per second. */
  speed: number;
};

/** Longest step the spring integrates at once; short enough to stay stable at the fastest timings. */
const SUBSTEP = 1 / 240;

/** Shortest build or release time, in seconds. */
const MIN_EASE = 0.05;

/** Least damping, so the spring always settles. */
const MIN_DAMPING = 0.1;

/** Smallest speed for full bend, in cards per second, so the share is never 0 ÷ 0. */
const MIN_FULL_SPEED = 0.01;

/** How many natural periods of the spring make up one build or release time. */
const SETTLE_FACTOR = 4;

/**
 * Advances the spring one short step toward its target, building at one pace
 * and releasing at another.
 *
 * @param state - The bend at the start of the step.
 * @param target - The share of full bend asked for, -1 to 1.
 * @param dt - Seconds to advance.
 * @param config - bendEase, bendRelease and bendOvershoot.
 * @returns The bend at the end of the step, held within -1 to 1.
 */
function springStep(
  state: BendState,
  target: number,
  dt: number,
  config: QueueConfig,
): BendState {
  const relaxing = Math.abs(target) < Math.abs(state.value);
  const ease = relaxing ? config.bendRelease : config.bendEase;
  const omega = SETTLE_FACTOR / Math.max(ease, MIN_EASE);
  const zeta = Math.max(1 - config.bendOvershoot, MIN_DAMPING);

  // Semi-implicit Euler: speed first, then the value from the new speed
  const accel =
    omega * omega * (target - state.value) - 2 * zeta * omega * state.speed;
  const speed = state.speed + accel * dt;
  const value = state.value + speed * dt;

  // An overshoot while building stops at the full bend
  if (Math.abs(value) > 1) return { value: Math.sign(value), speed: 0 };

  return { value, speed };
}

/**
 * Moves the bend one frame toward what the scroll speed asks for. Only the
 * speed added on top of the drift counts, so drifting alone keeps the track
 * straight; a damped spring builds the bend and settles it back.
 *
 * @param input.state - The bend at the start of the frame.
 * @param input.speed - Measured speed in cards per second, drift included.
 * @param input.drift - The drift's current share of that speed, in cards per second.
 * @param input.dt - Seconds since the previous frame.
 * @param input.config - bendFullSpeed, bendEase, bendRelease and bendOvershoot.
 * @returns The bend for the next frame.
 */
export function stepBend(input: {
  state: BendState;
  speed: number;
  drift: number;
  dt: number;
  config: QueueConfig;
}): BendState {
  const { config } = input;
  const dt = Math.min(Math.max(input.dt, 0), MAX_DT);

  // tanh eases into the limit, so a hard flick never hits a visible ceiling
  const added = input.speed - input.drift;
  const target = Math.tanh(
    added / Math.max(config.bendFullSpeed, MIN_FULL_SPEED),
  );

  const steps = Math.ceil(dt / SUBSTEP);
  let state = input.state;
  for (let i = 0; i < steps; i++) {
    state = springStep(state, target, dt / steps, config);
  }

  return state;
}
