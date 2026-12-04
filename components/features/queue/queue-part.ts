// Local modules
import type { QueueConfig } from "./config";

/** The geometry `clearGap` and `partShift` need from a laid-out card. */
type PartCard = {
  width: number;
  height: number;
  rotateY: number;
};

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
 * Extra distance along the track at which this card would stop overlapping its
 * neighbour on screen, beyond the current spacing. Uses the card's own size
 * for both cards.
 *
 * @param card - Width, height and rotateY of the moving card.
 * @param config - Track angle and resting spacing.
 * @returns The extra distance in px; 0 when the cards already clear.
 */
function clearGap(card: PartCard, config: QueueConfig): number {
  const angle = (config.angle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  const width = card.width * Math.abs(Math.cos((card.rotateY * Math.PI) / 180));
  const clear = Math.min(
    cos > 1e-3 ? width / cos : Infinity,
    sin > 1e-3 ? card.height / sin : Infinity,
  );

  return Math.max(0, clear - card.height * config.spacing);
}

/**
 * How far the Part effect pushes a card along the track, away from the gap.
 * The nearer neighbour (lower key, covering the hovered card) moves the full
 * clear gap × reveal; the farther side moves that times far share.
 *
 * @param delta - This card's index minus the gap centre; positive is further along.
 * @param card - The moving card's size and rotateY, used to size the gap.
 * @param strength - Effect share, 0 (rest) to 1 (full).
 * @param config - Queue config; uses hoverReach, hoverReveal and hoverFarShare.
 * @returns Signed shift in px along the track; 0 at the centre and outside reach.
 */
export function partShift(
  delta: number,
  card: PartCard,
  strength: number,
  config: QueueConfig,
): number {
  const weight = partWeight(delta, config.hoverReach);
  if (weight === 0) return 0;

  const side = delta < 0 ? 1 : config.hoverFarShare;

  return (
    Math.sign(delta) *
    clearGap(card, config) *
    config.hoverReveal *
    side *
    weight *
    strength
  );
}
