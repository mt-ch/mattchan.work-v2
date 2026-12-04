// React and Next.js
import { useEffect, useState } from "react";

// Third-party libraries
import { gsap } from "gsap";

// Local modules
import type { QueueConfig } from "./config";
import { createCore, type Core } from "./queue-core";
import { isPaused } from "./queue-input";
import { isStill, stepHover, type HoverState } from "./queue-hover";
import { measureSpeed, stepQueue } from "./queue-step";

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
    dt,
  });
}

/**
 * Builds the ticker callback: steps the motion by the frame time, measures
 * the speed, eases the hover effect and publishes the reading.
 *
 * @param core - The shared state.
 * @param publish - Receives each frame's reading.
 * @returns The callback to add to the GSAP ticker.
 */
function createTick(
  core: Core,
  publish: (reading: {
    position: number;
    speed: number;
    hover: HoverState;
  }) => void,
) {
  return (time: number, deltaTime: number) => {
    const before = core.motion.position;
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
      moved: core.motion.position - before,
      dt: deltaTime / 1000,
    });
    core.hoverState = easeHover(core, deltaTime / 1000);

    publish({
      position: core.motion.position,
      speed: core.speed,
      hover: core.hoverState,
    });
  };
}

/**
 * Runs the Queue's position on the GSAP ticker: it drifts by itself, carries
 * input momentum, and pauses the drift while input holds it.
 *
 * @param config - Queue config; read fresh each frame, so panel edits apply live.
 * @param reduced - When true the drift is off.
 * @returns The scroll position as a fractional card index, its speed in cards per second, the hover effect's card and amount, and the controls input drives it with.
 */
export function useQueuePosition(config: QueueConfig, reduced: boolean) {
  const [{ position, speed, hover }, setReading] = useState({
    position: 0,
    speed: 0,
    hover: { key: null, amount: 0 } as HoverState,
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

  return { position, speed, hover, controls };
}
