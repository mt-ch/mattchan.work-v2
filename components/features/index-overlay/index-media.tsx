// React and Next.js
import type { ComponentProps } from "react";

// Shared modules
import { MediaFrame, type MediaRatio } from "@/components/ui/media-frame";
import { TileVideo } from "@/components/ui/tile-video";

/**
 * Decorative Index media: an image cropped around its hotspot, with a muted
 * looping video over it when there is one (just the image, as poster, under
 * reduced motion).
 *
 * @param props.image - The image, and the poster when there is a video.
 * @param props.videoUrl - URL of the video to play over the image, or null.
 * @param props.ratio - The frame's aspect ratio.
 * @param props.sizes - Width hint for the image.
 * @param props.className - Classes for the frame.
 * @returns The framed media.
 */
export function IndexMedia({
  image,
  videoUrl,
  ratio,
  sizes,
  className,
}: {
  image: ComponentProps<typeof MediaFrame>["image"];
  videoUrl: string | null;
  ratio: MediaRatio;
  sizes: string;
  className?: string;
}) {
  return (
    <MediaFrame
      image={image}
      alt=""
      ratio={ratio}
      sizes={sizes}
      className={className}
    >
      {videoUrl ? <TileVideo src={videoUrl} /> : null}
    </MediaFrame>
  );
}
