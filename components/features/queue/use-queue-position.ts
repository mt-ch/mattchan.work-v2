// React and Next.js
import { useEffect, useState } from "react";

// Third-party libraries
import { gsap } from "gsap";

// Local modules
import type { QueueConfig } from "./config";
import { createCore } from "./queue-core";
import { createTick, type QueueReading } from "./queue-tick";

/**
 * Runs the Queue's position on the GSAP ticker: it drifts by itself, carries
 * input momentum, and pauses the drift while input holds it.
 *
 * @param config - Queue config; read fresh each frame, so panel edits apply live.
 * @param reduced - When true the drift is off.
 * @param paused - When true the ticker stops, so nothing moves until it is false again.
 * @returns The scroll position as a fractional card index, its speed in cards per second, the track's bend, the hover effect's gap centre and amount, the hovered card's key, and the controls input drives it with.
 */
export function useQueuePosition(
  config: QueueConfig,
  reduced: boolean,
  paused: boolean,
) {
  const [reading, setReading] = useState<QueueReading>({
    position: 0,
    speed: 0,
    bend: 0,
    hover: { at: null, atVelocity: 0, amount: 0 },
    hovered: null,
  });
  const [{ core, controls, apply }] = useState(() => createCore(config));

  useEffect(() => {
    apply(config, reduced);
  });

  useEffect(() => {
    if (paused) return;

    const tick = createTick(core, setReading);

    gsap.ticker.add(tick);

    return () => gsap.ticker.remove(tick);
  }, [core, paused]);

  return { ...reading, controls };
}
