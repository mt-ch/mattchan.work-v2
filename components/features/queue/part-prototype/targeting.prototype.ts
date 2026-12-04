// PROTOTYPE: throwaway. Track-geometry hover targeting for the Queue.
import type { QueueConfig } from "../config";
import type { QueueCard } from "../queue-layout";

/** A card's resting centre and height as drawn on screen, after perspective. */
export type ScreenPoint = { key: string; x: number; y: number; h: number };

/** What the targeting found for the pointer, with enough detail to draw it. */
export type Pick = {
  key: string | null;
  /** Fractional card index along the track nearest the pointer. */
  t: number | null;
  dist: number | null;
  band: number | null;
  foot: { x: number; y: number } | null;
};

/**
 * Projects each resting card's centre through the stage's perspective, so
 * targeting measures against where cards are drawn, not their layout position.
 */
export function screenPoints(
  cards: QueueCard[],
  config: QueueConfig,
  viewport: { width: number; height: number },
): ScreenPoint[] {
  const { width: w, height: h } = viewport;
  const p = config.perspective * h * config.cardHeight;
  const ox = config.cameraX * w;
  const oy = config.cameraY * h;

  return cards
    .filter((c) => p - c.z > 1)
    .map((c) => {
      const k = p / (p - c.z);
      return {
        key: c.key,
        x: ox + (w / 2 + c.x - ox) * k,
        y: oy + (h / 2 + c.y - oy) * k,
        h: c.height * c.scale * k,
      };
    })
    .sort((a, b) => Number(a.key) - Number(b.key));
}

/**
 * Finds the card a pointer targets: the nearest point on the on-screen track
 * polyline, kept only within the band, rounded to a card with a dead zone
 * that favours the current card.
 */
export function pickCard(
  pointer: { x: number; y: number } | null,
  points: ScreenPoint[],
  config: QueueConfig,
  current: string | null,
): Pick {
  const none: Pick = { key: null, t: null, dist: null, band: null, foot: null };
  if (!pointer || points.length < 2) return none;

  let best: Omit<Pick, "key"> | null = null;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    const u = Math.min(
      Math.max(((pointer.x - a.x) * dx + (pointer.y - a.y) * dy) / len2, 0),
      1,
    );
    const foot = { x: a.x + dx * u, y: a.y + dy * u };
    const dist = Math.hypot(pointer.x - foot.x, pointer.y - foot.y);
    if (best && dist >= (best.dist ?? Infinity)) continue;
    best = {
      t: Number(a.key) + u,
      dist,
      band: (a.h + (b.h - a.h) * u) * config.protoBand,
      foot,
    };
  }
  if (!best || best.t === null) return none;
  if ((best.dist ?? 0) > (best.band ?? 0)) return { ...best, key: null };

  // Stay on the current card until the pointer is clearly past halfway
  const held =
    current !== null &&
    Math.abs(best.t - Number(current)) <= 0.5 + config.protoDeadZone;

  return { ...best, key: held ? current : `${Math.round(best.t)}` };
}
