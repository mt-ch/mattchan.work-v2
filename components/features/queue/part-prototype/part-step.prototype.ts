// PROTOTYPE: throwaway. Eases Part's amount and springs its centre between cards.
import { MAX_DT, easeToward } from "../queue-step";
import type { HoverState } from "../queue-hover";

const GONE = 0.001;
const SUBSTEPS = 4;

/**
 * One frame of the refined Part: the amount eases in while a card is hovered
 * and the Queue is still; the centre `at` springs toward the hovered card, so
 * moving between cards slides the gap instead of closing and reopening it.
 */
export function stepPartHover(input: {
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

  let at = state.at ?? target ?? 0;
  let v = state.atVelocity ?? 0;
  if (target !== null && (state.at === undefined || state.amount < GONE)) {
    // Starting fresh: open the gap where the pointer is, no slide in
    at = target;
    v = 0;
  } else if (target !== null) {
    const h = dt / SUBSTEPS;
    for (let i = 0; i < SUBSTEPS; i++) {
      v += (input.stiffness * (target - at) - input.damping * v) * h;
      at += v * h;
    }
  }

  if (target === null && amount < GONE) {
    return { key: null, amount: 0, elapsed: 0, at: undefined, atVelocity: 0 };
  }

  return { key: hovered ?? state.key, amount, elapsed: 0, at, atVelocity: v };
}
