// Local modules
import type { Orientation } from "./orientation";
import { tileWidthFor } from "./orientation";
import type { QueueConfig } from "./config";
import { curveDepth } from "./depth-curve";
import type { HoverState } from "./queue-hover";
import { partShift } from "./queue-part";
import { trackPoint } from "./queue-track";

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
  /** The x and y offset on the track, bend included, before the hover effect; targeting reads it. */
  rest: { x: number; y: number };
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

/** What places a card on the track, shared by the layout and the hover effect. */
type Track = {
  config: QueueConfig;
  position: number;
  step: number;
  bend?: number;
};

/**
 * A card's position along the track before the hover effect, kept twice: the
 * effect moves `x` and `y`, while `rest` stays for targeting.
 *
 * @param input - Where on which track, as `trackPoint` takes it.
 * @returns The x and y offset in px, and the same as the resting position.
 */
function placeOnTrack(input: Parameters<typeof trackPoint>[0]) {
  const rest = trackPoint(input);

  return { ...rest, rest };
}

/**
 * Applies the Part effect: neighbours within reach slide along the track away
 * from the gap centre, which keeps its slot. Under reduced motion nothing moves
 * and the card nearest the centre brightens instead.
 *
 * @param card - A laid-out card.
 * @param hover - The gap centre and effect amount, when there is one.
 * @param track - The track the cards sit on.
 * @param reduced - When true the effect is a brightness change only.
 * @returns The card, changed if the effect reaches it.
 */
function applyHover(
  card: QueueCard,
  hover: HoverState | undefined,
  track: Track,
  reduced: boolean,
): QueueCard {
  const strength = (hover?.amount ?? 0) * track.config.hoverStrength;
  if (hover?.at == null || strength <= 0) return card;

  if (reduced) {
    if (Number(card.key) !== Math.round(hover.at)) return card;

    return { ...card, brightness: 1 + REDUCED_BRIGHTNESS * strength };
  }

  return partCard(card, hover.at, strength, track);
}

/**
 * Slides a card along the track away from the gap centre.
 *
 * @param card - A laid-out card.
 * @param at - Fractional card index the gap is centred on.
 * @param strength - Effect share, 0 to 1.
 * @param track - The track the cards sit on.
 * @returns The card, moved along the track if it is a neighbour within reach.
 */
function partCard(
  card: QueueCard,
  at: number,
  strength: number,
  track: Track,
): QueueCard {
  const delta = Number(card.key) - at;
  const shift = partShift(delta, card.height, strength, track.config);
  if (!Number.isFinite(shift) || shift === 0) return card;

  // Place the card again further along, so it follows the track's bend
  const offset = Number(card.key) - track.position + shift / track.step;

  return { ...card, ...trackPoint({ ...track, offset }) };
}

/**
 * Orders cards nearest first, ranks them by depth, then applies the hover effect.
 * Ranking comes first so the hover effect never reshuffles the cards.
 *
 * @param cards - Laid-out cards, unordered.
 * @param hover - The gap centre and effect amount, when there is one.
 * @param track - The track the cards sit on.
 * @param reduced - When true the hover effect is a brightness change only.
 * @returns The cards, nearest first.
 */
function rankAndHover(
  cards: QueueCard[],
  hover: HoverState | undefined,
  track: Track,
  reduced: boolean,
): QueueCard[] {
  return cards
    .sort((a, b) => b.z - a.z)
    .map((card, rank) => ({ ...card, depthRank: rank }))
    .map((card) => applyHover(card, hover, track, reduced));
}

/** What the Queue is laid out from. */
type LayoutInput = {
  count: number;
  orientations?: Orientation[];
  config: QueueConfig;
  position: number;
  viewport: { width: number; height: number };
  velocity?: number;
  bend?: number;
  hover?: HoverState;
  reduced?: boolean;
};

/**
 * Lays out the cards of the Queue: a diagonal fan from far (top-right) to near
 * (bottom-left), cards shrinking and fading with distance from the focus card.
 * The track is straight unless a bend turns it into an elbow at the focus card.
 *
 * @param input.count - Number of pieces; indices wrap by modulo.
 * @param input.orientations - Shape of each piece, used only when the config honours orientation.
 * @param input.config - Queue config.
 * @param input.position - Scroll position as a fractional card index; the focus card is the nearest integer.
 * @param input.viewport - Viewport size in px.
 * @param input.velocity - Signed scroll speed in cards per second; faster movement skews, rotates and spreads the cards. Defaults to 0.
 * @param input.bend - How far the track is bent at the focus card, -1 to 1 of pathBend; cards stay evenly spaced along it. Defaults to 0.
 * @param input.hover - The gap centre and how far the effect has eased in. Neighbours part; the card at the centre keeps its slot.
 * @param input.reduced - When true the hover effect only brightens the card nearest the centre.
 * @returns The visible cards, nearest first. Empty when there are no pieces.
 */
export function layoutQueue(input: LayoutInput): QueueCard[] {
  const { count, orientations, config, position, viewport } = input;
  if (count <= 0) return [];

  const height = viewport.height * config.cardHeight;
  const share = couplingShare(input.velocity ?? 0);
  const step = stepFor(config, height, share);
  const focusIndex = Math.round(position);
  const track = { config, position, step, bend: input.bend };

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
      ...placeOnTrack({ ...track, offset }),
      z: depthZ(config, offset, height),
      ...tiltFor(config, distance, share),
      scale: Math.max(config.minScale, 1 - distance * config.scaleFalloff),
      opacity: Math.max(0, 1 - distance * config.fadeFalloff),
      brightness: 1,
      depthRank: 0,
      focus: slot === 0,
    });
  }

  return rankAndHover(cards, input.hover, track, input.reduced ?? false);
}
