// Third-party libraries
import { gsap } from "gsap";

// Local modules
import type { QueueConfig } from "./config";
import { impulseFor } from "./queue-input";
import type { HoverState } from "./queue-hover";
import type { QueueCard } from "./queue-layout";
import type { QueueMotion } from "./queue-step";
import { targetCard } from "./queue-target";

/** Viewport size in px. */
type Viewport = { width: number; height: number };

/** What input can do to the Queue's motion. */
export type QueueControls = {
  /** Moves the position directly, as a drag does, and stops any momentum. */
  moveBy: (cards: number) => void;
  /** Sets the momentum, in cards per second, when a drag is let go. */
  fling: (velocity: number) => void;
  /** Adds momentum that coasts the given number of cards. */
  kick: (cards: number) => void;
  /** Holds the drift while true (pointer down, focus). */
  hold: (on: boolean) => void;
  /** Reports the card with focus, by key, or null when none. */
  focus: (key: string | null) => void;
  /** Reports where the mouse is, in viewport px, or null when it is away. */
  point: (pointer: { x: number; y: number } | null) => void;
  /** Re-chooses the card the pointer targets among the cards now on screen. */
  target: (cards: QueueCard[], viewport: Viewport) => void;
};

/** Mutable state shared by the ticker and the controls. */
export type Core = {
  motion: QueueMotion;
  holds: boolean;
  speed: number;
  /** Key of the card with focus, or null. */
  focused: string | null;
  /** Mouse position in viewport px, or null when it is away. */
  pointer: { x: number; y: number } | null;
  /** Key of the card the pointer targets, or null; a target holds the drift. */
  targeted: string | null;
  hoverState: HoverState;
  resumeAt: number;
  config: QueueConfig;
  reduced: boolean;
};

/**
 * Builds the controls that decide which card is hovered.
 *
 * @param core - The shared state.
 * @param touch - Restarts the resume delay.
 * @returns The focus, point and target controls.
 */
function createHoverControls(
  core: Core,
  touch: () => void,
): Pick<QueueControls, "focus" | "point" | "target"> {
  return {
    focus: (key) => {
      core.focused = key;
    },
    point: (pointer) => {
      core.pointer = pointer;
    },
    target: (cards, viewport) => {
      const next = targetCard({
        cards,
        viewport,
        config: core.config,
        pointer: core.pointer,
        current: core.targeted,
      });

      // Leaving the track starts the usual wait before the drift resumes
      if (core.targeted !== null && next === null) touch();
      core.targeted = next;
    },
  };
}

/**
 * Builds the shared state and the controls that push it around.
 *
 * @param config - The initial config.
 * @returns The core and its controls.
 */
export function createCore(config: QueueConfig) {
  const core: Core = {
    motion: { position: 0, velocity: 0, drift: 1 },
    holds: false,
    speed: 0,
    focused: null,
    pointer: null,
    targeted: null,
    hoverState: { key: null, amount: 0 },
    resumeAt: 0,
    config,
    reduced: false,
  };

  // Restart the resume delay, so the drift waits after any input
  const touch = () => {
    core.resumeAt = gsap.ticker.time + core.config.resumeDelay;
  };
  const set = (patch: Partial<QueueMotion>) => {
    core.motion = { ...core.motion, ...patch };
    touch();
  };

  const controls: QueueControls = {
    moveBy: (cards) =>
      set({ position: core.motion.position + cards, velocity: 0 }),
    fling: (velocity) => set({ velocity }),
    kick: (cards) =>
      set({
        velocity: core.motion.velocity + impulseFor(cards, core.config),
      }),
    hold: (on) => {
      core.holds = on;
      if (!on) touch();
    },
    ...createHoverControls(core, touch),
  };

  // Take the latest config and motion preference each render
  const apply = (next: QueueConfig, reduced: boolean) => {
    core.config = next;
    core.reduced = reduced;
  };

  return { core, controls, apply };
}
