"use client";

// Shared modules
import { preloadMediaFrame } from "@/components/ui/media-frame";

// Local modules
import { IndexMedia } from "./index-media";
import type { ReelFrame } from "./reel-frames";
import { useReelScroll } from "./use-reel-scroll";

/** Width hint for one frame; the Reel is short, so frames stay small. */
const FRAME_SIZES = "(min-width: 1024px) 20vw, 50vw";

/**
 * Starts loading a Reel's images ahead of its row opening, so nothing pops
 * in as it grows. Safe to call during render.
 *
 * @param frames - The Reel's frames.
 */
export function preloadReel(frames: ReelFrame[]) {
  frames.forEach((frame) =>
    preloadMediaFrame({
      image: frame.image,
      ratio: frame.ratio,
      sizes: FRAME_SIZES,
    }),
  );
}

/**
 * A Project's Reel: its story images and videos in a horizontal strip that
 * scrolls by itself in a slow, seamless loop, and by hand or swipe on top.
 * Copies of the frames sit end to end so the loop never shows a gap. It sits
 * inside the row's link, so its media is decorative and hidden from
 * assistive tech.
 *
 * @param props.frames - The frames, in story order.
 * @returns The Reel.
 */
export function Reel({ frames }: { frames: ReelFrame[] }) {
  const { reel, copies } = useReelScroll();

  return (
    <div
      ref={reel}
      aria-hidden
      data-reel
      className="flex h-64 scrollbar-none overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
    >
      {Array.from({ length: copies }, (_, copy) => (
        // Trailing padding stands in for the gap to the next copy
        <div key={copy} className="flex h-full shrink-0 gap-xs pr-xs">
          {frames.map((frame) => (
            <IndexMedia
              key={frame.key}
              image={frame.image}
              videoUrl={frame.videoUrl}
              ratio={frame.ratio}
              sizes={FRAME_SIZES}
              className="h-full shrink-0"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
