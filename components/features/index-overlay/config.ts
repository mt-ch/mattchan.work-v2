/** Tunable values for the Project list's Reels. */
export const reelConfig = {
  /** Ms the open row stays open before the cycle moves on to the next. */
  dwellMs: 6000,
  /** How fast the open Reel's marquee scrolls, in px per second. */
  marqueeSpeed: 30,
  /** Seconds the marquee waits after the visitor scrolls or swipes before it resumes. */
  marqueeResumeDelay: 1,
  /** Most copies of a short Reel's frames to lay end to end for the loop. */
  maxCopies: 8,
  /** Seconds a row takes to grow open or shrink closed. */
  rowDuration: 0.45,
};
