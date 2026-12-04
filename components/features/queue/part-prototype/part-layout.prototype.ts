// PROTOTYPE: throwaway. Refined Part: reveal-sized, uneven, sliding, with neighbours stepping back.
import type { QueueConfig } from "../config";
import {
  REDUCED_BRIGHTNESS,
  trackPoint,
  type QueueCard,
} from "../queue-layout";

/**
 * How strongly a card at a signed distance from the gap's centre is parted:
 * ramps 0 → 1 over the first card, then falls off to 0 past the reach. Smooth
 * in `d`, so the gap can slide through a card without a jump.
 */
function ramp(d: number, reach: number): number {
  const a = Math.abs(d);
  if (a <= 1) return a;
  if (reach <= 0) return 0;

  return Math.max(0, (reach + 1 - a) / reach);
}

/**
 * Gap along the track that just stops a card overlapping its neighbour on
 * screen, beyond today's spacing. Uses the card's own size for both cards.
 */
function clearGap(card: QueueCard, config: QueueConfig): number {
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

/** Applies the refined Part to one card, centred on the continuous index `at`. */
export function refinedPartCard(
  card: QueueCard,
  at: number,
  strength: number,
  config: QueueConfig,
  reduced: boolean,
): QueueCard {
  const d = Number(card.key) - at;

  if (reduced) {
    if (Math.round(at) !== Number(card.key)) return card;
    return { ...card, brightness: 1 + REDUCED_BRIGHTNESS * strength };
  }

  const r = ramp(d, config.hoverReach) * strength;
  if (r === 0) return card;

  // Lower keys are nearer the camera and cover the hovered card, so they part more
  const side = d < 0 ? 1 : config.protoFarShare;
  const shift =
    Math.sign(d) * clearGap(card, config) * config.protoReveal * side * r;
  const moved = trackPoint(config, shift);

  return {
    ...card,
    x: card.x + moved.x,
    y: card.y + moved.y,
    z: card.z - config.protoBack * card.height * r,
    scale: card.scale * (1 - config.protoShrink * r),
    opacity: card.opacity * (1 - config.protoDim * r),
  };
}
