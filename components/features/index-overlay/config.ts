/** Tunable values for the Project list's Reels. Times are all in ms. */
export const reelConfig = {
  /** Ms the open row stays open before the cycle moves on to the next. */
  dwellMs: 6000,
  /** How fast the open Reel scrolls by itself, in px per second. */
  scrollSpeedPxPerS: 30,
  /** Ms the Reel waits after the visitor scrolls or swipes it before it scrolls on by itself. */
  scrollResumeDelayMs: 1000,
  /** Most copies of a short Reel's frames to lay end to end for the loop. */
  maxCopies: 8,
  /** Ms a row takes to grow open or shrink closed. */
  rowDurationMs: 450,
};
