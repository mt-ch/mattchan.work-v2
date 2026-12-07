"use client";

// Shared modules
import { MediaFrame } from "@/components/ui/media-frame";
import { TileVideo } from "@/components/ui/tile-video";

// Local modules
import type { ReelFrame } from "./reel-frames";
import { useReelMarquee } from "./use-reel-marquee";

/** Width hint for one frame; the Reel is short, so frames stay small. */
const FRAME_SIZES = "(min-width: 1024px) 20vw, 50vw";

/**
 * One Reel frame: a story image, or a muted looping video over its poster
 * (just the poster under reduced motion), cropped around the hotspot.
 *
 * @param props.frame - The frame to show.
 * @returns The frame.
 */
function Frame({ frame }: { frame: ReelFrame }) {
  return (
    <MediaFrame
      image={frame.image}
      alt=""
      ratio={frame.ratio}
      sizes={FRAME_SIZES}
      className="h-full shrink-0"
    >
      {frame.videoUrl ? <TileVideo src={frame.videoUrl} /> : null}
    </MediaFrame>
  );
}

/**
 * A Project's Reel: its story images and videos in a horizontal strip that
 * scrolls by itself as a slow, seamless marquee, and by hand or swipe on top.
 * Copies of the frames sit end to end so the loop never shows a gap. It sits
 * inside the row's link, so its media is decorative and hidden from
 * assistive tech.
 *
 * @param props.frames - The frames, in story order.
 * @returns The Reel.
 */
export function Reel({ frames }: { frames: ReelFrame[] }) {
  const { reel, copies } = useReelMarquee();

  return (
    <div
      ref={reel}
      aria-hidden
      data-reel
      className="flex h-40 overflow-x-auto overscroll-x-contain"
    >
      {Array.from({ length: copies }, (_, copy) => (
        // Trailing padding stands in for the gap to the next copy
        <div key={copy} className="flex h-full shrink-0 gap-2xs pr-2xs">
          {frames.map((frame) => (
            <Frame key={frame.key} frame={frame} />
          ))}
        </div>
      ))}
    </div>
  );
}
