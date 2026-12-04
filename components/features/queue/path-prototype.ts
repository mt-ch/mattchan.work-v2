/**
 * PROTOTYPE, throwaway. The track as a curve instead of a straight diagonal.
 * Cards stay evenly spaced along the curve (by arc length) and the line still
 * moves as one rigid piece, so motion stays uniform. Switch with `?path=`.
 * The line is straight while it drifts; scrolling bends it by the speed the
 * visitor added (signed, so scrolling back bends it the other way).
 */

// Local modules
import type { QueueConfig } from "./config";

/** Shape of the track the cards slide along. */
export type PathKind = "line" | "arc" | "scurve" | "horizon" | "middle";

/** Every path, in switcher order. */
export const PATH_KINDS: PathKind[] = ["middle", "arc", "line"];

/** One-line name of each path, for the switcher label. */
export const PATH_NAMES: Record<PathKind, string> = {
  line: "Today: straight diagonal",
  arc: "Arc: constant bend, like a dial",
  scurve: "S-curve: straight at focus, bends both ends opposite ways",
  horizon: "Horizon: near half straight, far half sweeps away",
  middle: "Middle: an elbow at the focus card, both arms straight",
};

/** Integration steps per card; enough to resolve a sharp middle elbow without faceting. */
const STEPS = 96;

/**
 * How fast the track turns at a point, in radians per unit of normalised length.
 *
 * @param kind - The path shape.
 * @param u - Signed position along the track, normalised so the far end of the window is 1.
 * @param width - For the middle elbow: how wide the bend is, as a share of the half-window.
 * @returns The curvature at that point.
 */
function curvature(kind: PathKind, u: number, width: number): number {
  // A bell centred on the focus card, scaled so the far arm still turns by pathBend
  if (kind === "middle") {
    const w = Math.max(width, 0.01);
    return Math.exp(-((u / w) ** 2)) / ((w * Math.sqrt(Math.PI)) / 2);
  }
  if (kind === "arc") return 1;
  if (kind === "scurve") return 2 * u;
  if (kind === "horizon") return u > 0 ? 2 * u : 0;

  return 0;
}

/**
 * Where a card sits on the curved track: walks the curve from the focus point
 * for `along` px, turning as it goes, so equal distances stay equal on screen.
 *
 * @param input.kind - The path shape.
 * @param input.config - Queue config: track angle, direction and pathBend (total turn at the far end, in degrees).
 * @param input.along - Signed distance along the track from the focus point, in px.
 * @param input.reach - Distance along the track to the far end of the window, in px.
 * @param input.bend - Share of pathBend applied now, -1 to 1; from scroll speed.
 * @returns The x and y offset in px, and the track's turn there in degrees (for rolling the card).
 */
export function pathPoint(input: {
  kind: PathKind;
  config: QueueConfig;
  along: number;
  reach: number;
  bend: number;
}) {
  const { kind, config, along, reach } = input;
  const direction = config.direction < 0 ? -1 : 1;
  const base = (config.angle * Math.PI) / 180;
  const bend = (config.pathBend * input.bend * Math.PI) / 180;

  // Walk from the focus point, accumulating heading; midpoint rule per step
  const ds = along / STEPS;
  let x = 0;
  let y = 0;
  let turn = 0;
  for (let i = 0; i < STEPS; i++) {
    const u = (ds * (i + 0.5)) / Math.max(reach, 1);
    const k =
      (bend * curvature(kind, u, config.bendWidth)) / Math.max(reach, 1);
    const heading = base + turn + (k * ds) / 2;
    x += ds * Math.cos(heading);
    y -= ds * Math.sin(heading);
    turn += k * ds;
  }

  return { x: direction * x, y, roll: (-direction * turn * 180) / Math.PI };
}

/** The bend's spring state: where it is (-1 to 1 of pathBend) and how fast it is moving. */
export type BendState = { value: number; speed: number };

/**
 * Moves the bend one frame toward the share of full bend that the scroll speed
 * asks for. The drift is subtracted first, so auto-scroll alone keeps the line
 * straight; a spring makes the bend ease in and settle back when input stops.
 *
 * @param input.state - The bend at the start of the frame.
 * @param input.speed - Measured scroll speed, drift included, in cards per second.
 * @param input.drift - The drift's share of that speed, in cards per second.
 * @param input.dt - Seconds since the previous frame.
 * @param input.config - bendFullSpeed, bendEase, bendRelease and bendOvershoot.
 * @returns The bend for the next frame.
 */
export function stepBend(input: {
  state: BendState;
  speed: number;
  drift: number;
  dt: number;
  config: QueueConfig;
}): BendState {
  const { state, config } = input;
  const dt = Math.min(Math.max(input.dt, 0), 0.05);

  // Only the speed the visitor added, as a signed share of full bend; tanh
  // eases into the limit, so a hard flick never hits a visible ceiling
  const added =
    (input.speed - input.drift) / Math.max(config.bendFullSpeed, 0.01);
  const target = Math.tanh(added);

  // Damped spring: builds in about bendEase seconds and relaxes back in about
  // bendRelease seconds; overshoots when damping < 1
  const relaxing = Math.abs(target) < Math.abs(state.value);
  const ease = relaxing ? config.bendRelease : config.bendEase;
  const omega = 4 / Math.max(ease, 0.02);
  const zeta = Math.max(1 - config.bendOvershoot, 0.1);
  const accel =
    omega * omega * (target - state.value) - 2 * zeta * omega * state.speed;
  const speed = state.speed + accel * dt;

  return { value: state.value + speed * dt, speed };
}
