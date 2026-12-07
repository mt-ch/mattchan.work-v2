"use client";

// Local modules
import { Reel } from "./reel";
import type { ReelFrame } from "./reel-frames";
import { useRowReveal } from "./use-row-reveal";

/**
 * The Reel under a Project list row, growing in as the row opens and
 * shrinking away as it closes; instant under reduced motion.
 *
 * @param props.open - Whether the row is open.
 * @param props.frames - The Reel's frames, in story order.
 * @returns The Reel's wrapper, or nothing while the row is closed.
 */
export function RowReel({
  open,
  frames,
}: {
  open: boolean;
  frames: ReelFrame[];
}) {
  const { wrapper, rendered } = useRowReveal(open);
  if (!rendered) return null;

  return (
    <div ref={wrapper} className="overflow-hidden">
      {/* Padding, not the link's gap, so the space closes with the row */}
      <div className="pt-xs">
        <Reel frames={frames} />
      </div>
    </div>
  );
}
