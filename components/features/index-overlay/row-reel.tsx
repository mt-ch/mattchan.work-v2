"use client";

// React and Next.js
import type { Ref } from "react";

// Local modules
import { Reel } from "./reel";
import type { ReelFrame } from "./reel-frames";

/**
 * The Reel under a Project list row, in the wrapper whose height the Project
 * list moves as the row opens and closes.
 *
 * @param props.wrapperRef - Ref for the wrapper whose height moves.
 * @param props.frames - The Reel's frames, in story order.
 * @returns The Reel's wrapper.
 */
export function RowReel({
  wrapperRef,
  frames,
}: {
  wrapperRef: Ref<HTMLDivElement>;
  frames: ReelFrame[];
}) {
  return (
    <div ref={wrapperRef} className="overflow-hidden pb-sm">
      {/* Padding, not the link's gap, so the space closes with the row */}
      <Reel frames={frames} />
    </div>
  );
}
