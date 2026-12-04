// Local modules
import { MAX_DT, easeToward } from "./queue-step";

/** Queue speed, in cards per second, below which the Queue counts as still. */
export const STILL_SPEED = 0.02;

/** Amount below which a fading hover counts as gone, so the next card can take over. */
const GONE = 0.001;

/** Spring sub-steps per frame, so a long tick stays stable. */
const SUBSTEPS = 4;

/** Where the Part gap is, and how far the effect has eased in. */
export type HoverState = {
  /** Fractional card index the gap is centred on, or null when none. */
  at: number | null;
  /** Speed of `at`, in cards per second. */
  atVelocity: number;
  /** Effect share, 0 (rest) to 1 (full). */
  amount: number;
};

/**
 * Whether the Queue is still enough for the hover effect to show.
 *
 * @param speed - Smoothed Queue speed in cards per second, signed.
 * @returns True when the Queue is effectively at rest.
 */
export function isStill(speed: number): boolean {
  return Math.abs(speed) < STILL_SPEED;
}

/**
 * Springs `at` toward a card index, with stiffness and damping.
 *
 * @param at - Current gap centre, in cards.
 * @param atVelocity - Speed of `at`, in cards per second.
 * @param target - Card index to spring toward.
 * @param stiffness - Spring stiffness.
 * @param damping - Spring damping; below `2 * sqrt(stiffness)` it overshoots.
 * @param dt - Seconds to advance, already capped.
 * @returns The new centre and speed.
 */
function springToward(
  at: number,
  atVelocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): Pick<HoverState, "at" | "atVelocity"> {
  const h = dt / SUBSTEPS;
  let next = at;
  let velocity = atVelocity;

  for (let i = 0; i < SUBSTEPS; i++) {
    velocity += (stiffness * (target - next) - damping * velocity) * h;
    next += velocity * h;
  }

  return { at: next, atVelocity: velocity };
}

/**
 * Advances the hover effect by one frame. The amount eases up while a card is
 * hovered and the Queue is still, and down otherwise. The gap centre springs
 * toward the hovered card so the gap slides instead of closing and reopening.
 * When hover starts from nothing, the centre snaps to the target.
 *
 * @param input.state - Centre, speed and amount at the start of the frame.
 * @param input.hovered - Key of the targeted or focused card, or null.
 * @param input.still - True when the Queue is at rest.
 * @param input.rate - Ease speed per second.
 * @param input.stiffness - Spring stiffness of the sliding gap.
 * @param input.damping - Spring damping of the sliding gap.
 * @param input.dt - Seconds since the previous frame.
 * @returns The centre, speed and amount for the next frame.
 */
export function stepHover(input: {
  state: HoverState;
  hovered: string | null;
  still: boolean;
  rate: number;
  stiffness: number;
  damping: number;
  dt: number;
}): HoverState {
  const { state, hovered } = input;
  const dt = Math.min(Math.max(input.dt, 0), MAX_DT);
  const target = hovered === null ? null : Number(hovered);
  const amount =
    target !== null && input.still
      ? easeToward(state.amount, input.rate, dt)
      : 1 - easeToward(1 - state.amount, input.rate, dt);

  if (target === null && amount < GONE) {
    return { at: null, atVelocity: 0, amount: 0 };
  }

  // Starting from nothing: open the gap on the target, no slide in
  if (target !== null && (state.at === null || state.amount < GONE)) {
    return { at: target, atVelocity: 0, amount };
  }

  if (target === null || state.at === null) {
    return { at: state.at, atVelocity: state.atVelocity, amount };
  }

  return {
    ...springToward(
      state.at,
      state.atVelocity,
      target,
      input.stiffness,
      input.damping,
      dt,
    ),
    amount,
  };
}
