// Local modules
import type { QueueConfig } from "./config";

/**
 * How far the Part effect pushes a card along the track, away from the hovered card.
 *
 * @param delta - Card index of this card minus the hovered card's; positive is further along.
 * @param height - Card height in px.
 * @param strength - Effect share, 0 (rest) to 1 (full).
 * @param config - Queue config; uses hoverReach and hoverGap.
 * @returns Signed shift in px along the track; 0 for the hovered card and for cards outside reach.
 */
export function partShift(
  delta: number,
  height: number,
  strength: number,
  config: QueueConfig,
): number {
  const distance = Math.abs(delta);
  if (distance === 0 || distance > config.hoverReach) return 0;

  // Linear falloff: the next card moves the full gap, the furthest in reach the least
  const weight = (config.hoverReach + 1 - distance) / config.hoverReach;

  return Math.sign(delta) * config.hoverGap * height * weight * strength;
}
