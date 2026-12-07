// Shared modules
import { MediaFrame } from "@/components/ui/media-frame";
import { TileVideo } from "@/components/ui/tile-video";

// Local modules
import type { ReelFrame } from "./reel-frames";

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
 * scrolls by hand and swipes on touch. It sits inside the row's link, so its
 * media is decorative and hidden from assistive tech.
 *
 * @param props.frames - The frames, in story order.
 * @returns The Reel.
 */
export function Reel({ frames }: { frames: ReelFrame[] }) {
  return (
    <div
      aria-hidden
      data-reel
      className="flex h-40 gap-2xs overflow-x-auto overscroll-x-contain"
    >
      {frames.map((frame) => (
        <Frame key={frame.key} frame={frame} />
      ))}
    </div>
  );
}
