// Shared modules
import type { MediaRatio } from "@/components/ui/media-frame";
import type { ProjectsQueryResult } from "@/sanity.types";

type Story = ProjectsQueryResult[number]["story"];
type StoryCell = NonNullable<NonNullable<Story>[number]["items"]>[number];
type ImageCell = Extract<StoryCell, { _type: "imageCell" }>;

/** A story image or video poster, with its asset, hotspot and size. */
export type ReelImage = NonNullable<ImageCell["image"]>;

/** One frame of a Reel: a story image, or a video over its poster. */
export type ReelFrame = {
  /** Stable React key, the cell's key. */
  key: string;
  /** The image to show, or the video's poster. */
  image: ReelImage;
  /** 1:1 for a source taller than wide, otherwise 3:2. */
  ratio: Extract<MediaRatio, "square" | "wide">;
  /** URL of the video to play over the poster, or null for an image. */
  videoUrl: string | null;
};

/**
 * Picks a frame's crop from its source image's size: square when the image
 * is taller than wide, 3:2 otherwise or when the size is unknown.
 *
 * @param image - The story image or video poster.
 * @returns The frame's ratio.
 */
function ratioOf(image: ReelImage): ReelFrame["ratio"] {
  const size = image.metadata?.dimensions;
  if (!size?.width || !size.height) return "wide";

  return size.height > size.width ? "square" : "wide";
}

/**
 * Turns one story cell into a Reel frame. Text cells, and media cells whose
 * image is missing, give none.
 *
 * @param cell - The story cell.
 * @returns The frame, or null when the cell has no media to show.
 */
function toFrame(cell: StoryCell): ReelFrame | null {
  if (cell._type === "imageCell" && cell.image?.asset) {
    const { image } = cell;
    return { key: cell._key, image, ratio: ratioOf(image), videoUrl: null };
  }

  if (cell._type === "videoCell" && cell.poster?.asset) {
    const { poster, videoUrl } = cell;
    return { key: cell._key, image: poster, ratio: ratioOf(poster), videoUrl };
  }

  return null;
}

/**
 * Builds a Project's Reel: every image and video cell across its story Rows,
 * in story order.
 *
 * @param story - The Project's story Rows, or null when it has none.
 * @returns The Reel's frames, empty when the story has no media.
 */
export function toReelFrames(story: Story): ReelFrame[] {
  return (story ?? [])
    .flatMap((row) => row.items ?? [])
    .flatMap((cell) => toFrame(cell) ?? []);
}
