// Local modules
import type { QueueConfig } from "./config";
import type { QueueCard } from "./queue-layout";

/** A point or size pair in viewport px. */
type Point = { x: number; y: number };

/** A resting card as drawn on screen, after perspective. */
type DrawnCard = Point & {
  /** Card index along the track. */
  index: number;
  /** Card height on screen, in px. */
  height: number;
};

/** The place on the track nearest the pointer. */
type TrackHit = {
  /** Fractional card index. */
  index: number;
  /** Distance from the pointer, in px. */
  distance: number;
  /** Card height on screen there, in px. */
  height: number;
};

/**
 * Projects each resting card through the stage's perspective.
 *
 * @param cards - Laid-out cards.
 * @param config - Queue config; uses the perspective, card height and camera.
 * @param viewport - Viewport size in px.
 * @returns The cards in front of the camera as drawn on screen, in track order.
 */
function drawnCards(
  cards: QueueCard[],
  config: QueueConfig,
  viewport: { width: number; height: number },
): DrawnCard[] {
  const { width, height } = viewport;
  const perspective = config.perspective * height * config.cardHeight;
  const camera = { x: config.cameraX * width, y: config.cameraY * height };

  return cards
    .filter((card) => card.z < perspective)
    .map((card) => {
      const shrink = perspective / (perspective - card.z);

      return {
        index: Number(card.key),
        x: camera.x + (width / 2 + card.rest.x - camera.x) * shrink,
        y: camera.y + (height / 2 + card.rest.y - camera.y) * shrink,
        height: card.height * card.scale * shrink,
      };
    })
    .sort((a, b) => a.index - b.index);
}

/**
 * The nearest place to a point on the segment between two drawn cards.
 *
 * @param point - The pointer.
 * @param from - Card at the start of the segment.
 * @param to - Card at the end of the segment.
 * @returns The place, with its index and height interpolated between the cards.
 */
function hitSegment(point: Point, from: DrawnCard, to: DrawnCard): TrackHit {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const along = (point.x - from.x) * dx + (point.y - from.y) * dy;
  const share = Math.min(Math.max(along / (dx * dx + dy * dy || 1), 0), 1);

  return {
    index: from.index + (to.index - from.index) * share,
    distance: Math.hypot(
      point.x - (from.x + dx * share),
      point.y - (from.y + dy * share),
    ),
    height: from.height + (to.height - from.height) * share,
  };
}

/**
 * The nearest place to a point on the polyline through the drawn cards.
 *
 * @param point - The pointer.
 * @param drawn - Drawn cards in track order.
 * @returns The nearest place, or null with fewer than two cards.
 */
function nearestOnTrack(point: Point, drawn: DrawnCard[]): TrackHit | null {
  let best: TrackHit | null = null;

  for (let i = 1; i < drawn.length; i++) {
    const hit = hitSegment(point, drawn[i - 1], drawn[i]);
    if (!best || hit.distance < best.distance) best = hit;
  }

  return best;
}

/**
 * The card the pointer targets, chosen by track geometry and not hit-testing.
 * The pointer is matched to the nearest point of the track as drawn on screen,
 * and counts only within a band around it. Resting positions are used, so the
 * hover effect never moves its own target.
 *
 * @param input.cards - Laid-out cards; only their resting positions are read.
 * @param input.config - Queue config; uses the camera, hoverBand and hoverDeadZone.
 * @param input.viewport - Viewport size in px.
 * @param input.pointer - Pointer position in viewport px, or null when it is away.
 * @param input.current - Key of the card targeted last, or null.
 * @returns The targeted card's key, or null when the pointer is off the track.
 */
export function targetCard(input: {
  cards: QueueCard[];
  config: QueueConfig;
  viewport: { width: number; height: number };
  pointer: Point | null;
  current: string | null;
}): string | null {
  const { cards, config, viewport, pointer, current } = input;
  if (!pointer) return null;

  const hit = nearestOnTrack(pointer, drawnCards(cards, config, viewport));
  if (!hit || hit.distance > hit.height * config.hoverBand) return null;

  // Stay on the current card until the pointer is clearly past halfway
  const held =
    current !== null &&
    Math.abs(hit.index - Number(current)) <= 0.5 + config.hoverDeadZone;

  return held ? current : `${Math.round(hit.index)}`;
}
