// Local modules
import type { Orientation } from "./orientation";
import { tileWidthFor } from "./orientation";
import type { QueueConfig } from "./config";
import { curveDepth } from "./depth-curve";
import type { HoverState } from "./queue-hover";
import { partShift } from "./queue-part";
import { rippleOffset } from "./queue-ripple";
import { refinedPartCard } from "./part-prototype/part-layout.prototype";

/** How far Peel brings a card forward at full strength, in card heights. */
export const PEEL_LIFT = 0.25;

/** How far Tug slides a card out sideways at full strength, in card heights. */
export const TUG_DISTANCE = 0.3;

/** Brightness added to the hovered card at full strength under reduced motion. */
export const REDUCED_BRIGHTNESS = 0.2;

/** Aspect ratio (width ÷ height) of every Queue card: 4:5 portrait. */
export const CARD_RATIO = 4 / 5;

/** One card of the Queue, positioned relative to the centre of the viewport. */
export type QueueCard = {
  /** Unique among rendered cards, and the same card keeps it as the Queue moves. */
  key: string;
  /** Index into the pieces, after wrapping. */
  pieceIndex: number;
  /** Card size in px. */
  width: number;
  height: number;
  /** Offset of the card's centre from the viewport centre, in px. */
  x: number;
  y: number;
  z: number;
  rotateY: number;
  /** Skew along the track in degrees, from scroll velocity. */
  skew: number;
  /** Static slope of the card's top and bottom edges in degrees. */
  skewY: number;
  scale: number;
  opacity: number;
  /** Brightness multiplier; 1 is untouched. Only the reduced-motion hover changes it. */
  brightness: number;
  /** Cards ahead of this one, nearest first: 0 for the front-most card. */
  depthRank: number;
  /** True for the single card at the focus point. */
  focus: boolean;
};

/** Speed in cards per second at which velocity coupling reaches its full effect. */
export const FULL_COUPLING_SPEED = 4;

/**
 * Scroll speed as a share of the full coupling effect.
 *
 * @param velocity - Signed scroll speed in cards per second.
 * @returns A value from -1 to 1.
 */
function couplingShare(velocity: number): number {
  const share = velocity / FULL_COUPLING_SPEED;

  return Math.min(Math.max(share, -1), 1);
}

/**
 * Wraps an index into [0, count) so the Queue loops without an end.
 *
 * @param index - Any integer index.
 * @param count - Number of pieces.
 * @returns The wrapped index, or 0 when there are no pieces.
 */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0;

  return ((index % count) + count) % count;
}

/**
 * Width of a card: its piece's shape when the config honours orientation, else 4:5.
 *
 * @param config - Queue config.
 * @param orientation - The piece's orientation, when known.
 * @param height - Card height in px.
 * @returns The card width in px.
 */
function cardWidth(
  config: QueueConfig,
  orientation: Orientation | undefined,
  height: number,
): number {
  if (config.honourOrientation && orientation) {
    return tileWidthFor(orientation, height);
  }

  return height * CARD_RATIO;
}

/**
 * Z position of a card: how far back it sits, shaped by the config's depth curve.
 *
 * @param config - Queue config.
 * @param offset - Signed distance ahead of the focus point, in cards.
 * @param height - Card height in px.
 * @returns Z in px; negative is further from the camera.
 */
function depthZ(config: QueueConfig, offset: number, height: number): number {
  const depth = curveDepth(config.depthCurve, offset, config.renderAfter);

  return -depth * height * config.depthStep;
}

/**
 * Rotation and skew of a card, in degrees, from its distance and the scroll speed.
 *
 * @param config - Queue config.
 * @param distance - Absolute distance from the focus point, in cards.
 * @param share - Scroll speed as a share of full coupling, -1 to 1.
 * @returns The signed rotateY, velocity skew and static skewY, mirrored by the config's direction.
 */
function tiltFor(config: QueueConfig, distance: number, share: number) {
  const direction = config.direction < 0 ? -1 : 1;
  const rotate =
    config.rotateY +
    distance * config.rotateFalloff +
    share * config.velocityRotate;

  return {
    rotateY: direction * rotate,
    skew: direction * share * config.velocitySkew,
    skewY: direction * config.skewY,
  };
}

/**
 * Distance between neighbouring cards, widened by scroll speed.
 *
 * @param config - Queue config.
 * @param height - Card height in px.
 * @param share - Scroll speed as a share of full coupling, -1 to 1.
 * @returns The step along the track in px.
 */
function stepFor(config: QueueConfig, height: number, share: number): number {
  return (
    height * config.spacing * (1 + config.velocitySpread * Math.abs(share))
  );
}

/**
 * Where a point along the track sits, given the track angle and direction.
 *
 * @param config - Queue config.
 * @param along - Distance along the track from the focus point, in px.
 * @returns The x and y offset in px.
 */
export function trackPoint(config: QueueConfig, along: number) {
  const angle = (config.angle * Math.PI) / 180;
  const direction = config.direction < 0 ? -1 : 1;

  return {
    x: direction * along * Math.cos(angle),
    y: -along * Math.sin(angle),
  };
}

/**
 * Applies the hover effect. Peel and Tug change the hovered card only; Part and
 * Ripple also reach its neighbours. No card's slot on the track ever moves.
 *
 * @param card - A laid-out card.
 * @param hover - The hovered card's key and effect amount, when there is one.
 * @param config - Queue config.
 * @param reduced - When true the effect is a brightness change only.
 * @returns The card, changed if it is the hovered one.
 */
function applyHover(
  card: QueueCard,
  hover: HoverState | undefined,
  config: QueueConfig,
  reduced: boolean,
): QueueCard {
  const strength = (hover?.amount ?? 0) * config.hoverStrength;
  if (!hover || strength <= 0) return card;
  // PROTOTYPE: variant C's refined Part, centred on a sliding position
  if (config.hoverEffect === "part" && hover.at !== undefined) {
    return refinedPartCard(card, hover.at, strength, config, reduced);
  }
  if (config.hoverEffect === "ripple") {
    return rippleCard(card, hover, config, reduced, strength);
  }
  if (config.hoverEffect === "part" && !reduced && hover.key != null) {
    return partCard(card, hover.key, strength, config);
  }
  if (config.hoverEffect === "off" || card.key !== hover.key) return card;

  // Reduced motion only brightens the card
  if (reduced) {
    return { ...card, brightness: 1 + REDUCED_BRIGHTNESS * strength };
  }

  if (config.hoverEffect === "tug") return tugCard(card, config, strength);

  return {
    ...card,
    rotateY: card.rotateY * (1 - strength),
    z: card.z + PEEL_LIFT * card.height * strength,
  };
}

/**
 * Applies Ripple to one card: the hovered card lifts, and its neighbours
 * within reach are pushed by a travelling wave. Under reduced motion only the
 * hovered card brightens.
 *
 * @param card - A laid-out card.
 * @param hover - The hovered card's key, amount and elapsed time.
 * @param config - Queue config.
 * @param reduced - When true the effect is a brightness change only.
 * @param strength - Hover amount times the config's strength.
 * @returns The card, changed if the effect reaches it.
 */
function rippleCard(
  card: QueueCard,
  hover: HoverState,
  config: QueueConfig,
  reduced: boolean,
  strength: number,
): QueueCard {
  if (reduced) {
    if (card.key !== hover.key) return card;

    return { ...card, brightness: 1 + REDUCED_BRIGHTNESS * strength };
  }

  // Keys are card indices, so their difference is the distance in cards
  const distance = Math.abs(Number(card.key) - Number(hover.key));
  const push = rippleOffset({
    distance,
    reach: config.hoverReach,
    elapsed: hover.elapsed,
  });
  if (push === 0) return card;

  return { ...card, z: card.z + push * card.height * strength };
}

/**
 * Slides a card along the track away from the hovered card (Part effect).
 *
 * @param card - A laid-out card.
 * @param hoveredKey - Key of the hovered card.
 * @param strength - Effect share, 0 to 1.
 * @param config - Queue config.
 * @returns The card, moved along the track if it is a neighbour within reach.
 */
function partCard(
  card: QueueCard,
  hoveredKey: string,
  strength: number,
  config: QueueConfig,
): QueueCard {
  const delta = Number(card.key) - Number(hoveredKey);
  const shift = partShift(delta, card.height, strength, config);
  if (!Number.isFinite(shift) || shift === 0) return card;

  // Moving along the track shifts x and y together
  const moved = trackPoint(config, shift);

  return { ...card, x: card.x + moved.x, y: card.y + moved.y };
}

/**
 * Slides a card out sideways, at right angles to the track, keeping its place along it.
 *
 * @param card - The hovered card.
 * @param config - Queue config.
 * @param strength - Effect strength, 0 to 1.
 * @returns The card moved across the track.
 */
function tugCard(card: QueueCard, config: QueueConfig, strength: number) {
  const angle = (config.angle * Math.PI) / 180;
  const direction = config.direction < 0 ? -1 : 1;
  const distance = TUG_DISTANCE * card.height * strength;

  return {
    ...card,
    x: card.x + direction * distance * Math.sin(angle),
    y: card.y + distance * Math.cos(angle),
  };
}

/**
 * Orders cards nearest first, ranks them by depth, then applies the hover effect.
 * Ranking comes first so lifting a card never reshuffles the others.
 *
 * @param cards - Laid-out cards, unordered.
 * @param hover - The hovered card's key and effect amount, when there is one.
 * @param config - Queue config.
 * @param reduced - When true the hover effect is a brightness change only.
 * @returns The cards, nearest first.
 */
function rankAndHover(
  cards: QueueCard[],
  hover: HoverState | undefined,
  config: QueueConfig,
  reduced: boolean,
): QueueCard[] {
  return cards
    .sort((a, b) => b.z - a.z)
    .map((card, rank) => ({ ...card, depthRank: rank }))
    .map((card) => applyHover(card, hover, config, reduced));
}

/**
 * Lays out the cards of the Queue: a diagonal fan from far (top-right) to near
 * (bottom-left), cards shrinking and fading with distance from the focus card.
 *
 * @param input.count - Number of pieces; indices wrap by modulo.
 * @param input.orientations - Shape of each piece, used only when the config honours orientation.
 * @param input.config - Queue config.
 * @param input.position - Scroll position as a fractional card index; the focus card is the nearest integer.
 * @param input.viewport - Viewport size in px.
 * @param input.velocity - Signed scroll speed in cards per second; faster movement skews, rotates and spreads the cards. Defaults to 0.
 * @param input.hover - The card the hover effect is on and how far it has eased in. Only that card changes; its slot on the track does not.
 * @param input.reduced - When true the hover effect only brightens the hovered card.
 * @returns The visible cards, nearest first. Empty when there are no pieces.
 */
export function layoutQueue(input: {
  count: number;
  orientations?: Orientation[];
  config: QueueConfig;
  position: number;
  viewport: { width: number; height: number };
  velocity?: number;
  hover?: HoverState;
  reduced?: boolean;
}): QueueCard[] {
  const { count, orientations, config, position, viewport } = input;
  if (count <= 0) return [];

  const height = viewport.height * config.cardHeight;
  const share = couplingShare(input.velocity ?? 0);
  const step = stepFor(config, height, share);
  const focusIndex = Math.round(position);

  const cards: QueueCard[] = [];
  for (let slot = -config.renderBefore; slot <= config.renderAfter; slot++) {
    // Distance ahead of the focus point, in cards; fractional while moving
    const offset = focusIndex + slot - position;
    const absolute = focusIndex + slot;
    const distance = Math.abs(offset);
    const pieceIndex = wrapIndex(absolute, count);
    const orientation = orientations?.[pieceIndex];

    cards.push({
      key: `${absolute}`,
      pieceIndex,
      width: cardWidth(config, orientation, height),
      height,
      ...trackPoint(config, offset * step),
      z: depthZ(config, offset, height),
      ...tiltFor(config, distance, share),
      scale: Math.max(config.minScale, 1 - distance * config.scaleFalloff),
      opacity: Math.max(0, 1 - distance * config.fadeFalloff),
      brightness: 1,
      depthRank: 0,
      focus: slot === 0,
    });
  }

  return rankAndHover(cards, input.hover, config, input.reduced ?? false);
}
