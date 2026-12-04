// Local modules
import type { QueueConfig } from "./config";

/** Integration steps from the focus point to a card; enough that a sharp elbow does not facet. */
const STEPS = 96;

/** Narrowest elbow, as a share of the half-window. */
const MIN_WIDTH = 0.01;

/**
 * The bell that concentrates the track's curvature at the focus card.
 *
 * @param u - Distance along the track, where the far end of the window is 1.
 * @param width - Width of the elbow, in the same units.
 * @returns The bell's height at that point, 1 at the focus card.
 */
function bell(u: number, width: number): number {
  return Math.exp(-((u / width) ** 2));
}

/**
 * Area under the bell from one distance to another, by the midpoint rule.
 *
 * @param from - Start distance.
 * @param to - End distance.
 * @param width - Width of the elbow.
 * @returns The area.
 */
function bellArea(from: number, to: number, width: number): number {
  const du = (to - from) / STEPS;

  let area = 0;
  for (let i = 0; i < STEPS; i++) area += bell(from + du * (i + 0.5), width);

  return area * du;
}

/**
 * Walks the bent track from the focus point, turning as it goes, so equal
 * distances along it stay equal on screen.
 *
 * @param input.along - Signed distance along the track from the focus point, in px.
 * @param input.reach - Distance to the far end of the window, in px.
 * @param input.base - Heading of the track at the focus point, in radians.
 * @param input.turn - Total turn by the far end, in radians.
 * @param input.width - Width of the elbow, as a share of the half-window.
 * @returns The x and y offset in px; y is negative going up the screen.
 */
function walk(input: {
  along: number;
  reach: number;
  base: number;
  turn: number;
  width: number;
}) {
  const { along, reach, base, turn } = input;
  const width = Math.max(input.width, MIN_WIDTH);

  // Scale the bell so the heading has turned by exactly `turn` at the far end
  const perArea = turn / bellArea(0, 1, width);

  const ds = along / STEPS;
  const du = ds / reach;
  let x = 0;
  let y = 0;
  let heading = base;
  for (let i = 0; i < STEPS; i++) {
    const turned = perArea * bell(du * (i + 0.5), width) * du;
    const middle = heading + turned / 2;
    x += ds * Math.cos(middle);
    y -= ds * Math.sin(middle);
    heading += turned;
  }

  return { x, y };
}

/**
 * Where a point along the track sits: a straight diagonal, or with a bend, an
 * elbow at the focus point whose two arms turn toward the same side.
 *
 * @param input.config - Track angle, direction, pathBend, bendWidth and renderAfter, the far end of the window.
 * @param input.offset - Signed distance along the track from the focus point, in cards.
 * @param input.step - Distance between neighbouring cards along the track, in px.
 * @param input.bend - Share of pathBend applied, -1 to 1. Defaults to 0.
 * @returns The x and y offset in px.
 */
export function trackPoint(input: {
  config: QueueConfig;
  offset: number;
  step: number;
  bend?: number;
}) {
  const { config } = input;
  const along = input.offset * input.step;
  const reach = config.renderAfter * input.step;
  const base = (config.angle * Math.PI) / 180;
  const turn = (config.pathBend * (input.bend ?? 0) * Math.PI) / 180;
  const direction = config.direction < 0 ? -1 : 1;

  // The straight track needs no walking
  const point =
    turn === 0 || reach <= 0
      ? { x: along * Math.cos(base), y: -along * Math.sin(base) }
      : walk({ along, reach, base, turn, width: config.bendWidth });

  return { x: direction * point.x, y: point.y };
}
