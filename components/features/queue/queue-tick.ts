// Local modules
import type { QueueConfig } from "./config";
import { stepBend, type BendState } from "./queue-bend";
import { isPaused } from "./queue-input";
import { isStill, stepHover, type HoverState } from "./queue-hover";
import type { Point } from "./queue-stage";
import {
  driftVelocity,
  measureSpeed,
  stepQueue,
  type QueueMotion,
} from "./queue-step";

/** Mutable state shared by the ticker and the controls. */
export type Core = {
  motion: QueueMotion;
  /** Position at the end of the last frame, so moves made between frames are measured. */
  seen: number;
  holds: boolean;
  speed: number;
  bend: BendState;
  /** Key of the card with focus, or null. */
  focused: string | null;
  /** Mouse position in viewport px, or null when it is away. */
  pointer: Point | null;
  /** Key of the card the pointer targets, or null; a target holds the drift. */
  targeted: string | null;
  hoverState: HoverState;
  resumeAt: number;
  config: QueueConfig;
  reduced: boolean;
};

/**
 * The state of a Queue that has not moved yet: straight, drifting at full share.
 *
 * @param config - The initial config.
 * @returns The state.
 */
export function restingCore(config: QueueConfig): Core {
  return {
    motion: { position: 0, velocity: 0, drift: 1 },
    seen: 0,
    holds: false,
    speed: 0,
    bend: { value: 0, rate: 0 },
    focused: null,
    pointer: null,
    targeted: null,
    hoverState: { at: null, atVelocity: 0, amount: 0 },
    resumeAt: 0,
    config,
    reduced: false,
  };
}

/**
 * Eases the hover effect one frame: in while a card is hovered and the Queue is still.
 *
 * @param core - The shared state.
 * @param dt - Seconds since the previous frame.
 * @returns The new hover state.
 */
function easeHover(core: Core, dt: number): HoverState {
  return stepHover({
    state: core.hoverState,
    // Keyboard focus takes priority over the pointer
    hovered: core.focused ?? core.targeted,
    still: isStill(core.speed),
    rate: core.config.hoverRate,
    stiffness: core.config.hoverStiffness,
    damping: core.config.hoverDamping,
    dt,
  });
}

/**
 * Bends the track one frame, from the speed added on top of the drift.
 *
 * @param core - The shared state.
 * @param dt - Seconds since the previous frame.
 * @returns The new bend.
 */
function easeBend(core: Core, dt: number): BendState {
  return stepBend({
    state: core.bend,
    speed: core.speed,
    drift: driftVelocity({
      share: core.motion.drift,
      reduced: core.reduced,
      config: core.config,
    }),
    dt,
    config: core.config,
  });
}

/** What the position hook publishes each frame. */
export type QueueReading = {
  /** Scroll position as a fractional card index. */
  position: number;
  /** Measured speed in cards per second. */
  speed: number;
  /** How far the track is bent, -1 to 1. */
  bend: number;
  /** The hover effect's gap centre and amount. */
  hover: HoverState;
  /** Key of the card with keyboard focus, else the one the pointer targets; null when neither. */
  hovered: string | null;
};

/**
 * Builds the ticker callback: steps the motion by the frame time, measures
 * the speed, bends the track, eases the hover effect and publishes the reading.
 *
 * @param core - The shared state.
 * @param publish - Receives each frame's reading.
 * @returns The callback to add to the GSAP ticker.
 */
export function createTick(
  core: Core,
  publish: (reading: QueueReading) => void,
) {
  return (time: number, deltaTime: number) => {
    core.motion = stepQueue({
      motion: core.motion,
      paused: isPaused({
        holds: core.holds || core.targeted !== null,
        now: time,
        resumeAt: core.resumeAt,
      }),
      reduced: core.reduced,
      dt: deltaTime / 1000,
      config: core.config,
    });

    // Measure the speed, drift and drags included, for velocity coupling
    core.speed = measureSpeed({
      previous: core.speed,
      moved: core.motion.position - core.seen,
      dt: deltaTime / 1000,
    });
    core.seen = core.motion.position;
    core.bend = easeBend(core, deltaTime / 1000);
    core.hoverState = easeHover(core, deltaTime / 1000);

    publish({
      position: core.motion.position,
      speed: core.speed,
      bend: core.bend.value,
      hover: core.hoverState,
      // Keyboard focus takes priority over the pointer, as in the hover effect
      hovered: core.focused ?? core.targeted,
    });
  };
}
