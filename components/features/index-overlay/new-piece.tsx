// React and Next.js
import Link from "next/link";

// Local modules
import { IndexMedia } from "./index-media";
import type { NewPiece as NewPieceView } from "./index-view";
import { LabelledSection } from "./labelled-section";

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
  return (
    <LabelledSection
      label="New"
      className="flex flex-col gap-xs border-t border-muted p-xs lg:mt-auto"
    >
      <Link
        href={`/work/${piece.slug}`}
        className="type-mono-caption flex flex-col gap-xs text-surface hover:text-muted focus-visible:text-muted"
      >
        <IndexMedia
          image={piece.image}
          videoUrl={piece.videoUrl}
          ratio={piece.orientation === "portrait" ? "portrait" : "wide"}
          sizes="(min-width: 1024px) 33vw, 100vw"
        />

        <span className="flex gap-xs">
          <span className="text-muted">{piece.year}</span>
          <span className="flex-1">{piece.title}</span>
          {piece.caption ? <span>{piece.caption}</span> : null}
        </span>
      </Link>
    </LabelledSection>
  );
}
