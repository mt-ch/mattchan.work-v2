// React and Next.js
import Link from "next/link";
import { useId } from "react";

// Shared modules
import { MediaFrame } from "@/components/ui/media-frame";
import { TileVideo } from "@/components/ui/tile-video";

// Local modules
import type { NewPiece as NewPieceView } from "./index-view";

/**
 * The New section at the foot of the expanded Identity card: the New piece at
 * its own orientation, labelled with its Project's year and title and its
 * caption, linking to the Project's Work page. A video plays muted and looping,
 * or shows its poster under reduced motion.
 *
 * @param props.piece - The New piece.
 * @returns The New section.
 */
export function NewPiece({ piece }: { piece: NewPieceView }) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-xs border-t border-muted/30 p-xs lg:mt-auto"
    >
      <h3 id={headingId} className="type-mono-caption text-muted">
        New
      </h3>

      <Link
        href={`/work/${piece.slug}`}
        className="type-mono-caption flex flex-col gap-xs text-surface hover:text-muted focus-visible:text-muted"
      >
        <MediaFrame
          image={piece.image}
          alt=""
          ratio={piece.orientation === "portrait" ? "portrait" : "wide"}
          sizes="(min-width: 1024px) 33vw, 100vw"
        >
          {piece.videoUrl ? <TileVideo src={piece.videoUrl} /> : null}
        </MediaFrame>

        <span className="flex gap-xs">
          <span className="text-muted">{piece.year}</span>
          <span className="flex-1">{piece.title}</span>
          {piece.caption ? <span>{piece.caption}</span> : null}
        </span>
      </Link>
    </section>
  );
}
