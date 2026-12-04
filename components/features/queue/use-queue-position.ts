// React and Next.js
import { useEffect, useState } from "react";

// Third-party libraries
import { gsap } from "gsap";

// Local modules
import type { QueueConfig } from "./config";
import type { HoverState } from "./queue-hover";
import { impulseFor } from "./queue-input";
import type { QueueMotion } from "./queue-step";
import { createTick, restingCore, type QueueReading } from "./queue-tick";

/** What input can do to the Queue's motion. */
export type QueueControls = {
  /** Moves the position directly, as a drag does, and stops any momentum. */
  moveBy: (cards: number) => void;
  /** Sets the momentum, in cards per second, when a drag is let go. */
  fling: (velocity: number) => void;
  /** Adds momentum that coasts the given number of cards. */
  kick: (cards: number) => void;
  /** Holds the drift while true (pointer down, hover, focus). */
  hold: (on: boolean) => void;
  /** Reports the card under the pointer or focus, by key, or null when none. */
  hover: (key: string | null) => void;
};

/**
 * Builds the shared state and the controls that push it around.
 *
 * @param config - The initial config.
 * @returns The core and its controls.
 */
function createCore(config: QueueConfig) {
  const core = restingCore(config);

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
    hover: (key) => {
      core.hovered = key;
    },
  };

  // Take the latest config and motion preference each render
  const apply = (next: QueueConfig, reduced: boolean) => {
    core.config = next;
    core.reduced = reduced;
  };

  return { core, controls, apply };
}

/**
 * Runs the Queue's position on the GSAP ticker: it drifts by itself, carries
 * input momentum, and pauses the drift while input holds it.
 *
 * @param config - Queue config; read fresh each frame, so panel edits apply live.
 * @param reduced - When true the drift is off.
 * @returns The scroll position as a fractional card index, its speed in cards per second, the track's bend, the hover effect's card and amount, and the controls input drives it with.
 */
export function useQueuePosition(config: QueueConfig, reduced: boolean) {
  const [reading, setReading] = useState<QueueReading>({
    position: 0,
    speed: 0,
    bend: 0,
    hover: { key: null, amount: 0 },
  });
  const [{ core, controls, apply }] = useState(() => createCore(config));

  useEffect(() => {
    apply(config, reduced);
  });

  useEffect(() => {
    const tick = createTick(core, setReading);

    gsap.ticker.add(tick);

    return () => gsap.ticker.remove(tick);
  }, [core]);

  return { ...reading, controls };
}
