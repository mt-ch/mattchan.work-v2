/**
 * PROTOTYPE, throwaway. Four ways the Queue could move on scroll instead of as
 * one rigid line, switchable live with `?wave=` and the floating bar:
 * rope, ripple, hinge, ruler (and none, today's behaviour). Delete once one wins.
 */

// Local modules
import type { QueueConfig } from "./config";

/** Which wave the Queue shows while it moves. */
export type WaveKind = "none" | "rope" | "ripple" | "hinge" | "ruler";

/** Every wave, in switcher order. */
export const WAVE_KINDS: WaveKind[] = [
  "none",
  "rope",
  "ripple",
  "hinge",
  "ruler",
];

/** One-line name of each wave, for the switcher label. */
export const WAVE_NAMES: Record<WaveKind, string> = {
  none: "Today: rigid line",
  rope: "Trailing rope (lagged bend)",
  ripple: "Depth ripple (lagged z push)",
  hinge: "Domino hinge (lagged rotateY)",
  ruler: "Flexing ruler (bow, no lag)",
};

/** Seconds of speed history kept, enough for the farthest card at the slowest delay. */
const HISTORY_SECONDS = 4;

/**
 * A ring of recent speed readings, so a card can react to how fast the Queue
 * moved a moment ago rather than right now.
 *
 * @returns push to record a reading, and at to read the speed some seconds ago.
 */
export function createSpeedHistory() {
  const samples: { time: number; speed: number }[] = [];

  const push = (time: number, speed: number) => {
    samples.push({ time, speed });
    while (samples.length > 2 && samples[0].time < time - HISTORY_SECONDS) {
      samples.shift();
    }
  };

  // Walk back from the newest sample to the one at or before the wanted time
  const at = (secondsAgo: number): number => {
    if (samples.length === 0) return 0;
    const wanted = samples[samples.length - 1].time - secondsAgo;
    for (let i = samples.length - 1; i > 0; i--) {
      const a = samples[i - 1];
      const b = samples[i];
      if (a.time <= wanted) {
        const t = b.time === a.time ? 1 : (wanted - a.time) / (b.time - a.time);
        return a.speed + (b.speed - a.speed) * t;
      }
    }

    return samples[0].speed;
  };

  return { push, at };
}

/** What a wave adds to one card. */
export type WaveDelta = { dx: number; dy: number; dz: number; rotate: number };

/**
 * How a wave bends one card, from its place in the line and the scroll speed
 * it feels (now for the ruler, a moment ago for the lagged waves).
 *
 * @param input.kind - Which wave.
 * @param input.config - Queue config: track angle, direction, wave amount and rest bend.
 * @param input.offset - Signed distance ahead of the focus point, in cards.
 * @param input.height - Card height in px.
 * @param input.share - Scroll speed now, as a share of full coupling (-1 to 1).
 * @param input.lagged - Scroll speed this card feels after its delay, same scale.
 * @returns Offsets in px and an extra rotateY in degrees.
 */
export function waveFor(input: {
  kind: WaveKind;
  config: QueueConfig;
  offset: number;
  height: number;
  share: number;
  lagged: number;
}): WaveDelta {
  const { kind, config, offset, height, share, lagged } = input;
  const amount = config.waveAmount;
  const direction = config.direction < 0 ? -1 : 1;
  const angle = (config.angle * Math.PI) / 180;

  // 0 at the focus card, 1 at the far end of the window
  const reach = Math.max(config.renderAfter, 1);
  const t = Math.min(Math.abs(offset) / reach, 1);
  const sign = offset < 0 ? -1 : 1;

  // Sideways from the track
  let across = 0;
  let dz = 0;
  let rotate = 0;

  if (kind === "rope") across += amount * 1.2 * height * lagged * sign * t;
  if (kind === "ruler") across += amount * 1.5 * height * share * t * t;
  if (kind === "ripple") dz = -amount * 1.5 * height * Math.abs(lagged);
  if (kind === "hinge") rotate = direction * amount * 35 * lagged;

  return {
    dx: direction * across * Math.sin(angle),
    dy: across * Math.cos(angle),
    dz,
    rotate,
  };
}
