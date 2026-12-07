/** Tuning for how the Reel and its row move. */
export type ReelMotionConfig = {
  /** How fast the open Reel's marquee scrolls, in px per second. */
  marqueeSpeed: number;
  /** Seconds the marquee waits after the visitor scrolls or swipes before it resumes. */
  resumeDelay: number;
  /** Most copies of a short Reel's frames to lay end to end for the loop. */
  maxCopies: number;
  /** Seconds a row takes to grow open or shrink closed. */
  rowDuration: number;
};

export const reelMotionConfig: ReelMotionConfig = {
  marqueeSpeed: 30,
  resumeDelay: 1,
  maxCopies: 8,
  rowDuration: 0.45,
};
