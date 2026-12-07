/**
 * Tunable timings and easing for the Index's motion, kept in one place so
 * they can be tuned together by eye. Times are all in ms.
 */
export const indexMotionConfig = {
  /** The Index's shared ease, as cubic-bezier control points. */
  ease: [0.76, 0, 0.24, 1],
  /** The Project list's rows. */
  rows: {
    /** Ms a row takes to grow open or shrink closed. */
    durationMs: 600,
    /** Px an opening row's Reel rises as it fades in. */
    reelRisePx: 8,
    /** Ms the pointer must stay on a row before it opens. */
    hoverIntentMs: 100,
    /** Ms a row's hover and focus colour takes to change. */
    hoverColourMs: 200,
  },
} as const;
