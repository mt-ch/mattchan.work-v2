// Local modules
import type { QueueConfig } from "./config";

/**
 * How strongly a card at a signed distance from the gap's centre is parted:
 * ramps 0 to 1 over the first card, then falls off to 0 past the reach.
 *
 * @param delta - This card's index minus the gap centre; positive is further along.
 * @param reach - How many cards either side the effect reaches.
 * @returns A weight from 0 to 1, smooth in `delta` so the gap can slide through a card.
 */
function partWeight(delta: number, reach: number): number {
  const distance = Math.abs(delta);
  if (distance <= 1) return distance;
  if (reach <= 0) return 0;

  return Math.max(0, (reach + 1 - distance) / reach);
}

/**
 * How far the Part effect pushes a card along the track, away from the gap.
 *
 * @param delta - This card's index minus the gap centre; positive is further along.
 * @param height - Card height in px.
 * @param strength - Effect share, 0 (rest) to 1 (full).
 * @param config - Queue config; uses hoverReach and hoverGap.
 * @returns Signed shift in px along the track; 0 at the centre and outside reach.
 */
export function partShift(
  delta: number,
  height: number,
  strength: number,
  config: QueueConfig,
): number {
  const weight = partWeight(delta, config.hoverReach);
  if (weight === 0) return 0;

  return Math.sign(delta) * config.hoverGap * height * weight * strength;
}
