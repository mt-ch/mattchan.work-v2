// Local modules
import { reelMotionConfig } from "./reel-motion-config";

/**
 * Counts the copies of a Reel's frames to lay end to end so the marquee can
 * scroll one whole copy along while the Reel stays filled, with no gap at the
 * end. Short Reels get more copies, up to a cap.
 *
 * @param viewportWidth - Visible width of the Reel in px.
 * @param setWidth - Width of one copy of the frames, trailing gap included, in px.
 * @param maxCopies - Most copies to lay out.
 * @returns How many copies to render; one until the set is measured.
 */
export function reelCopies(
  viewportWidth: number,
  setWidth: number,
  maxCopies = reelMotionConfig.maxCopies,
): number {
  if (setWidth <= 0) return 1;

  // One copy to scroll away, plus enough to fill the viewport behind it
  const needed = Math.ceil(viewportWidth / setWidth) + 1;

  return Math.min(Math.max(needed, 2), maxCopies);
}

/**
 * Moves the marquee on by one frame and wraps it into the first copy, so the
 * jump back lands on an identical picture.
 *
 * @param offset - Current scroll offset in px.
 * @param seconds - Time since the last frame in seconds.
 * @param speed - Marquee speed in px per second.
 * @param setWidth - Width of one copy of the frames in px.
 * @returns The new scroll offset, in [0, setWidth).
 */
export function advanceReel(
  offset: number,
  seconds: number,
  speed: number,
  setWidth: number,
): number {
  if (setWidth <= 0) return offset;

  const next = offset + speed * seconds;

  return ((next % setWidth) + setWidth) % setWidth;
}
